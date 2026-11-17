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

module.exports = {
  getTripRequestForUser,
  createProposal,
  getProposalsForPassengerRequest,
  mapProposalRow
};