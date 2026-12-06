const { pool } = require('../config/db');

async function getDashboard() {
  const [[totals]] = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM trip_requests)                          AS requests,
      (SELECT COUNT(*) FROM proposals)                              AS proposals,
      (SELECT COUNT(*) FROM trip_requests WHERE status = 'confirmed') AS confirmations
  `);

  const [byDestination] = await pool.query(`
    SELECT d.id   AS destinationId,
           d.name AS destinationName,
           s.name AS stationName,
           COUNT(*) AS requestCount
    FROM trip_requests tr
    JOIN destinations d ON d.id = tr.destination_id
    JOIN stations s     ON s.id = d.station_id
    GROUP BY d.id, d.name, s.name
    ORDER BY requestCount DESC, d.name ASC
  `);

  const [recentRequests] = await pool.query(`
    SELECT tr.id,
           tr.passenger_id    AS passengerId,
           tr.destination_id  AS destinationId,
           s.name             AS stationName,
           d.name             AS destinationName,
           DATE_FORMAT(tr.travel_date, '%Y-%m-%d') AS travelDate,
           TIME_FORMAT(tr.travel_time, '%H:%i')    AS travelTime,
           tr.passenger_count AS passengerCount,
           tr.status,
           tr.created_at      AS createdAt
    FROM trip_requests tr
    JOIN destinations d ON d.id = tr.destination_id
    JOIN stations s     ON s.id = d.station_id
    ORDER BY tr.created_at DESC, tr.id DESC
    LIMIT 10
  `);

  return {
    totals: {
      requests: Number(totals.requests),
      proposals: Number(totals.proposals),
      confirmations: Number(totals.confirmations),
    },
    byDestination: byDestination.map(r => ({ ...r, requestCount: Number(r.requestCount) })),
    recentRequests,
  };
}

module.exports = { getDashboard };