const { pool } = require('../config/db');
const ApiError = require('../utils/ApiError');
const { mapTripRequestRow } = require('./trip-request.service');

const REQUEST_SELECT = `
  SELECT
    tr.id,
    tr.passenger_id,
    tr.destination_id,
    s.name AS station_name,
    d.name AS destination_name,
    tr.travel_date,
    tr.travel_time,
    tr.passenger_count,
    tr.status,
    tr.created_at,
    tr.updated_at
  FROM trip_requests tr
  INNER JOIN destinations d ON d.id = tr.destination_id
  INNER JOIN stations s ON s.id = d.station_id`;

const PROPOSAL_SELECT = `
  SELECT
    p.id,
    p.trip_request_id,
    p.driver_id,
    u.full_name AS driver_name,
    p.departure_time,
    p.available_seats,
    p.status,
    p.created_at,
    p.updated_at
  FROM proposals p
  INNER JOIN users u ON u.id = p.driver_id`;

/** Ligne SQL (proposals + users) → contrat TypeScript `Proposal` (camelCase). */
function mapProposalRow(row) {
  return {
    id: row.id,
    tripRequestId: row.trip_request_id,
    driverId: row.driver_id,
    driverName: row.driver_name,
    departureTime: String(row.departure_time).slice(0, 5), // HH:mm
    availableSeats: row.available_seats,
    status: row.status,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : undefined,
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : undefined
  };
}

/**
 * Règles d'accès d'un chauffeur à une demande :
 *  - la demande existe (404)
 *  - sa destination est exactement celle du trajet du chauffeur (403)
 *  - elle n'est ni confirmée ni annulée (409)
 * `executor` = le pool, ou la connexion quand on est dans une transaction.
 */
async function assertDriverCanAnswer(executor, request, driverId) {
  if (!request) {
    throw new ApiError(404, 'Cette demande est introuvable.');
  }
  const [routes] = await executor.execute(
    'SELECT destination_id FROM driver_routes WHERE driver_id = ?',
    [driverId]
  );
  if (routes.length === 0 || routes[0].destination_id !== request.destination_id) {
    throw new ApiError(403, 'Cette demande ne correspond pas à votre trajet.');
  }
  if (request.status === 'confirmed' || request.status === 'cancelled') {
    throw new ApiError(409, 'Cette demande n\'est plus disponible.');
  }
}

/**
 * Une demande par son id, pour l'écran du passager (US07) ou du chauffeur (US06).
 * - passager : seulement sa propre demande
 * - chauffeur : seulement une demande de son trajet, encore ouverte
 */
async function getTripRequestForUser(user, tripRequestId) {
  const [rows] = await pool.execute(`${REQUEST_SELECT} WHERE tr.id = ? LIMIT 1`, [tripRequestId]);
  const row = rows[0];

  if (user.role === 'passenger') {
    if (!row) throw new ApiError(404, 'Cette demande est introuvable.');
    if (row.passenger_id !== user.id) {
      throw new ApiError(403, 'Vous ne pouvez consulter que vos propres demandes.');
    }
  } else if (user.role === 'driver') {
    await assertDriverCanAnswer(pool, row, user.id);
  } else {
    throw new ApiError(403, 'Accès refusé : votre rôle ne permet pas cette action.');
  }

  return mapTripRequestRow(row);
}

/**
 * US06 — Proposer un départ.
 * Une transaction : soit la proposition est enregistrée ET la demande passe à
 * « proposed », soit rien n'est modifié.
 */
async function createProposal(driverId, tripRequestId, { departureTime, availableSeats }) {
  const conn = await pool.getConnection();
  let proposalId;

  try {
    await conn.beginTransaction();

    // FOR UPDATE verrouille la demande jusqu'à la fin de la transaction :
    // deux envois simultanés ne peuvent pas se mélanger.
    const [rows] = await conn.execute(
      `SELECT id, destination_id, passenger_count, status
       FROM trip_requests WHERE id = ? FOR UPDATE`,
      [tripRequestId]
    );
    const request = rows[0];

    await assertDriverCanAnswer(conn, request, driverId);

    if (availableSeats < request.passenger_count) {
      throw new ApiError(
        400,
        `Il faut au moins ${request.passenger_count} places pour accueillir les passagers de cette demande.`
      );
    }

    try {
      const [inserted] = await conn.execute(
        `INSERT INTO proposals (trip_request_id, driver_id, departure_time, available_seats, status)
         VALUES (?, ?, ?, ?, 'pending')`,
        [tripRequestId, driverId, departureTime, availableSeats]
      );
      proposalId = inserted.insertId;
    } catch (error) {
      // Contrainte uq_proposals_request_driver : une seule proposition par chauffeur et par demande
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ApiError(409, 'Vous avez déjà envoyé une proposition pour cette demande.');
      }
      throw error;
    }

    // La demande devient « proposed » (si elle l'est déjà, rien ne change)
    await conn.execute(
      "UPDATE trip_requests SET status = 'proposed' WHERE id = ? AND status = 'pending'",
      [tripRequestId]
    );

    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }

  const [created] = await pool.execute(`${PROPOSAL_SELECT} WHERE p.id = ? LIMIT 1`, [proposalId]);
  return mapProposalRow(created[0]);
}

/**
 * US07 — Propositions reçues pour une demande (inchangé).
 */
async function getProposalsForPassengerRequest(passengerId, tripRequestId) {
  const [requestRows] = await pool.execute(`${REQUEST_SELECT} WHERE tr.id = ? LIMIT 1`, [tripRequestId]);

  if (requestRows.length === 0) {
    throw new ApiError(404, 'Cette demande est introuvable.');
  }
  if (requestRows[0].passenger_id !== passengerId) {
    throw new ApiError(403, 'Vous ne pouvez consulter que les propositions de vos propres demandes.');
  }

  const [proposalRows] = await pool.execute(
    `${PROPOSAL_SELECT}
     WHERE p.trip_request_id = ?
     ORDER BY p.departure_time ASC, p.id ASC`,
    [tripRequestId]
  );

  return {
    request: mapTripRequestRow(requestRows[0]),
    proposals: proposalRows.map(mapProposalRow)
  };
}
/**
 * US09 — Suivre ses propositions et confirmations (Chauffeur connecté).
 * Renvoie chaque proposition du chauffeur avec la demande de trajet associée
 * sous la forme { proposal, request } attendue par le frontend.
 */
async function getProposalsForDriver(driverId) {
  const [rows] = await pool.execute(
    `SELECT
       p.id,
       p.trip_request_id,
       p.driver_id,
       u.full_name AS driver_name,
       p.departure_time,
       p.available_seats,
       p.status,
       p.created_at,
       p.updated_at,
       tr.id AS req_id,
       tr.passenger_id AS req_passenger_id,
       tr.destination_id AS req_destination_id,
       s.name AS req_station_name,
       d.name AS req_destination_name,
       tr.travel_date AS req_travel_date,
       tr.travel_time AS req_travel_time,
       tr.passenger_count AS req_passenger_count,
       tr.status AS req_status,
       tr.created_at AS req_created_at,
       tr.updated_at AS req_updated_at
     FROM proposals p
     INNER JOIN users u ON u.id = p.driver_id
     INNER JOIN trip_requests tr ON tr.id = p.trip_request_id
     INNER JOIN destinations d ON d.id = tr.destination_id
     INNER JOIN stations s ON s.id = d.station_id
     WHERE p.driver_id = ?
     ORDER BY p.created_at DESC, p.id DESC`,
    [driverId]
  );

  return rows.map((row) => ({
    proposal: mapProposalRow(row),
    request: mapTripRequestRow({
      id: row.req_id,
      passenger_id: row.req_passenger_id,
      destination_id: row.req_destination_id,
      station_name: row.req_station_name,
      destination_name: row.req_destination_name,
      travel_date: row.req_travel_date,
      travel_time: row.req_travel_time,
      passenger_count: row.req_passenger_count,
      status: row.req_status,
      created_at: row.req_created_at,
      updated_at: row.req_updated_at
    })
  }));
}

/**
 * US10 — Refuser une proposition (Passager propriétaire de la demande).
 * - Passe la proposition à 'refused'
 * - Si aucune autre proposition 'pending' ne subsiste pour cette demande,
 *   la demande repasse de 'proposed' à 'pending' (toujours ouverte aux offres).
 */
async function refuseProposal(passengerId, proposalId) {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [rows] = await conn.execute(
      `SELECT p.id, p.trip_request_id, p.status AS proposal_status,
              tr.passenger_id, tr.status AS request_status
       FROM proposals p
       INNER JOIN trip_requests tr ON tr.id = p.trip_request_id
       WHERE p.id = ?
       FOR UPDATE`,
      [proposalId]
    );

    const row = rows[0];
    if (!row) {
      throw new ApiError(404, 'Proposition introuvable.');
    }
    if (row.passenger_id !== passengerId) {
      throw new ApiError(403, "Vous n'êtes pas autorisé à refuser cette proposition.");
    }
    if (row.request_status === 'confirmed' || row.request_status === 'cancelled') {
      throw new ApiError(409, "Cette demande n'est plus modifiable.");
    }
    if (row.proposal_status !== 'pending') {
      throw new ApiError(409, 'Cette proposition a déjà été traitée.');
    }

    // 1. Passer la proposition à 'refused'
    await conn.execute(
      "UPDATE proposals SET status = 'refused' WHERE id = ?",
      [proposalId]
    );

    // 2. Vérifier s'il reste d'autres propositions 'pending' sur cette demande
    const [remaining] = await conn.execute(
      "SELECT COUNT(*) AS cnt FROM proposals WHERE trip_request_id = ? AND status = 'pending'",
      [row.trip_request_id]
    );

    if (remaining[0].cnt === 0) {
      await conn.execute(
        "UPDATE trip_requests SET status = 'pending' WHERE id = ? AND status = 'proposed'",
        [row.trip_request_id]
      );
    }

    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }

  const [updated] = await pool.execute(`${PROPOSAL_SELECT} WHERE p.id = ? LIMIT 1`, [proposalId]);
  return mapProposalRow(updated[0]);
}


/**
 * US13 — Annuler une proposition (Chauffeur propriétaire, proposition encore « pending »).
 * L'UPDATE gardé évite d'écraser une acceptation survenue au même moment.
 */
async function cancelProposalByDriver(driverId, proposalId) {
  const [result] = await pool.execute(
    "UPDATE proposals SET status = 'cancelled' WHERE id = ? AND driver_id = ? AND status = 'pending'",
    [proposalId, driverId]
  );

  if (result.affectedRows === 0) {
    const [rows] = await pool.execute('SELECT driver_id, status FROM proposals WHERE id = ?', [proposalId]);
    const row = rows[0];
    if (!row) {
      throw new ApiError(404, 'Proposition introuvable.');
    }
    if (row.driver_id !== driverId) {
      throw new ApiError(403, 'Vous ne pouvez annuler que vos propres propositions.');
    }
    if (row.status === 'accepted') {
      throw new ApiError(409, 'Une proposition acceptée ne peut pas être annulée.');
    }
    throw new ApiError(409, 'Cette proposition ne peut plus être annulée.');
  }

  const [updated] = await pool.execute(`${PROPOSAL_SELECT} WHERE p.id = ? LIMIT 1`, [proposalId]);
  return mapProposalRow(updated[0]);
}


module.exports = {
  getTripRequestForUser,
  createProposal,
  getProposalsForPassengerRequest,
  getProposalsForDriver,
  refuseProposal,
  cancelProposalByDriver,
  mapProposalRow
};