const { pool } = require('../config/db');
const ApiError = require('../utils/ApiError');

/**
 * Formate une ligne SQL issue de la jointure trip_requests + destinations + stations
 * vers le contrat TypeScript `TripRequest` (camelCase).
 */
function mapTripRequestRow(row) {
  const formattedDate =
    row.travel_date instanceof Date
      ? `${row.travel_date.getFullYear()}-${String(row.travel_date.getMonth() + 1).padStart(2, '0')}-${String(row.travel_date.getDate()).padStart(2, '0')}`
      : String(row.travel_date).slice(0, 10);

  const formattedTime = String(row.travel_time).slice(0, 5); // HH:mm attendu par formatHeure()

  return {
    id: row.id,
    passengerId: row.passenger_id,
    destinationId: row.destination_id,
    stationName: row.station_name,
    destinationName: row.destination_name,
    travelDate: formattedDate,
    travelTime: formattedTime,
    passengerCount: row.passenger_count,
    status: row.status,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : undefined,
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : undefined
  };
}

/**
 * US03 — Publier une demande de trajet (inchangé)
 */
async function createTripRequest(passengerId, payload) {
  const { stationId, destinationId, travelDate, travelTime, passengerCount } = payload;

  const [stationRows] = await pool.execute(
    'SELECT id, name FROM stations WHERE id = ? LIMIT 1',
    [stationId]
  );
  if (stationRows.length === 0) {
    throw new ApiError(400, 'La station de départ sélectionnée n\'existe pas.');
  }

  const [destRows] = await pool.execute(
    'SELECT id, station_id, name FROM destinations WHERE id = ? LIMIT 1',
    [destinationId]
  );
  if (destRows.length === 0) {
    throw new ApiError(400, 'La destination sélectionnée n\'existe pas.');
  }
  if (destRows[0].station_id !== stationId) {
    throw new ApiError(
      400,
      `La destination "${destRows[0].name}" n'appartient pas à la station "${stationRows[0].name}".`
    );
  }

  const [insertResult] = await pool.execute(
    `INSERT INTO trip_requests (
      passenger_id,
      destination_id,
      travel_date,
      travel_time,
      passenger_count,
      status
    ) VALUES (?, ?, ?, ?, ?, 'pending')`,
    [passengerId, destinationId, travelDate, travelTime, passengerCount]
  );

  const insertedId = insertResult.insertId;

  const [createdRows] = await pool.execute(
    `SELECT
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
    INNER JOIN stations s ON s.id = d.station_id
    WHERE tr.id = ?
    LIMIT 1`,
    [insertedId]
  );

  return mapTripRequestRow(createdRows[0]);
}

/**
 * US05 — Consulter les demandes correspondant à la destination du chauffeur connecté.
 * - Récupère le trajet unique du chauffeur depuis `driver_routes`
 * - Filtre uniquement les demandes de cette destination avec statut 'pending' ou 'proposed'
 * - Exclut 'confirmed' et 'cancelled'
 */
async function getOpenRequestsForDriver(driverId) {
  // 1. Récupérer le trajet affecté au chauffeur dans `driver_routes`
  const [routeRows] = await pool.execute(
    `SELECT
      dr.destination_id,
      d.name AS destination_name,
      s.id AS station_id,
      s.name AS station_name
    FROM driver_routes dr
    INNER JOIN destinations d ON d.id = dr.destination_id
    INNER JOIN stations s ON s.id = d.station_id
    WHERE dr.driver_id = ?
    LIMIT 1`,
    [driverId]
  );

  if (routeRows.length === 0) {
    throw new ApiError(404, 'Aucun trajet configuré pour ce compte chauffeur.');
  }

  const driverRoute = {
    destinationId: routeRows[0].destination_id,
    destinationName: routeRows[0].destination_name,
    stationId: routeRows[0].station_id,
    stationName: routeRows[0].station_name
  };

  // 2. Récupérer les demandes correspondantes (exploite idx_trip_requests_destination_status)
  const [requestRows] = await pool.execute(
    `SELECT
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
    INNER JOIN stations s ON s.id = d.station_id
    WHERE tr.destination_id = ?
      AND tr.status IN ('pending', 'proposed')
    ORDER BY tr.travel_date ASC, tr.travel_time ASC`,
    [driverRoute.destinationId]
  );

  return {
    driverRoute,
    requests: requestRows.map(mapTripRequestRow)
  };
}
/**
 * US04 — Suivre mes demandes : demandes du passager connecté,
 * des plus récentes aux plus anciennes (exploite idx_trip_requests_passenger).
 */
async function getTripRequestsForPassenger(passengerId) {
  const [rows] = await pool.execute(
    `SELECT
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
    INNER JOIN stations s ON s.id = d.station_id
    WHERE tr.passenger_id = ?
    ORDER BY tr.created_at DESC, tr.id DESC`,
    [passengerId]
  );

  return rows.map(mapTripRequestRow);
}

/**
 * US11 — Annuler une demande non confirmée (passager propriétaire uniquement).
 * - 'pending' ou 'proposed' -> 'cancelled'
 * - les propositions encore 'pending' passent à 'not_selected'
 */
async function cancelTripRequest(passengerId, requestId) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // On verrouille la demande pour éviter une annulation et une acceptation simultanées
    const [rows] = await connection.execute(
      'SELECT id, passenger_id, status FROM trip_requests WHERE id = ? FOR UPDATE',
      [requestId]
    );

    if (rows.length === 0) {
      throw new ApiError(404, 'Cette demande est introuvable.');
    }
    const request = rows[0];

    if (request.passenger_id !== passengerId) {
      throw new ApiError(403, 'Vous ne pouvez annuler que vos propres demandes.');
    }
    if (request.status === 'confirmed') {
      throw new ApiError(409, 'Une demande confirmée ne peut pas être annulée.');
    }
    if (request.status === 'cancelled') {
      throw new ApiError(409, 'Cette demande est déjà annulée.');
    }

    await connection.execute(
      "UPDATE trip_requests SET status = 'cancelled' WHERE id = ?",
      [requestId]
    );
    await connection.execute(
      "UPDATE proposals SET status = 'not_selected' WHERE trip_request_id = ? AND status = 'pending'",
      [requestId]
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  // On renvoie la demande à jour, au format habituel
  const [updatedRows] = await pool.execute(
    `SELECT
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
    INNER JOIN stations s ON s.id = d.station_id
    WHERE tr.id = ?
    LIMIT 1`,
    [requestId]
  );
  return mapTripRequestRow(updatedRows[0]);
}

module.exports = {
  createTripRequest,
  getOpenRequestsForDriver,
  getTripRequestsForPassenger,
  cancelTripRequest,
  mapTripRequestRow
};
