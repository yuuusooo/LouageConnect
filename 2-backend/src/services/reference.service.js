const { pool } = require('../config/db');

async function getAllStations() {
  const [rows] = await pool.execute(
    'SELECT id, name FROM stations ORDER BY id ASC'
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name
  }));
}

async function getDestinations(stationId = null) {
  let query = 'SELECT id, station_id, name FROM destinations';
  const params = [];

  if (stationId !== null) {
    query += ' WHERE station_id = ?';
    params.push(stationId);
  }

  query += ' ORDER BY id ASC';

  const [rows] = await pool.execute(query, params);
  return rows.map((row) => ({
    id: row.id,
    stationId: row.station_id,
    name: row.name
  }));
}

module.exports = {
  getAllStations,
  getDestinations
};