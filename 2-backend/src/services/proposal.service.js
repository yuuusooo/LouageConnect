const { pool } = require('../config/db');
const ApiError = require('../utils/ApiError');
const { mapTripRequestRow } = require('./trip-request.service');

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
 * US07 — Propositions reçues pour une demande.
 * - La demande doit exister (404) et appartenir au passager connecté (403)
 * - Toutes les propositions sont renvoyées, quel que soit leur statut
 *   (le front affiche aussi Refusée / Non retenue / Annulée)
 */
async function getProposalsForPassengerRequest(passengerId, tripRequestId) {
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
    WHERE tr.id = ?
    LIMIT 1`,
    [tripRequestId]
  );

  if (requestRows.length === 0) {
    throw new ApiError(404, 'Cette demande est introuvable.');
  }
  if (requestRows[0].passenger_id !== passengerId) {
    throw new ApiError(403, 'Vous ne pouvez consulter que les propositions de vos propres demandes.');
  }

  const [proposalRows] = await pool.execute(
    `SELECT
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
    INNER JOIN users u ON u.id = p.driver_id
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
  getProposalsForPassengerRequest,
  mapProposalRow
};