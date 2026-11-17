const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const ApiError = require('../utils/ApiError');

const SQL_USER_BY_EMAIL = `
  SELECT u.id, u.full_name, u.email, u.password_hash, u.role,
         d.id AS destination_id, d.name AS destination_name,
         s.id AS station_id, s.name AS station_name
  FROM users u
  LEFT JOIN driver_routes dr ON dr.driver_id = u.id
  LEFT JOIN destinations d ON d.id = dr.destination_id
  LEFT JOIN stations s ON s.id = d.station_id
  WHERE u.email = ?
  LIMIT 1`;

/** Même forme que l'interface User du front (camelCase, sans password_hash). */
function toUser(row) {
  const user = { id: row.id, fullName: row.full_name, email: row.email, role: row.role };
  if (row.role === 'driver' && row.destination_id) {
    user.driverRoute = {
      destinationId: row.destination_id,
      destinationName: row.destination_name,
      stationId: row.station_id,
      stationName: row.station_name
    };
  }
  return user;
}

async function login(email, password) {
  const [rows] = await pool.execute(SQL_USER_BY_EMAIL, [email]);
  const row = rows[0];
  const valid = row && (await bcrypt.compare(password, row.password_hash));
  if (!valid) {
    throw new ApiError(401, 'E-mail ou mot de passe incorrect.');
  }

  const token = jwt.sign({ id: row.id, role: row.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h'
  });
  return { token, user: toUser(row) };
}

module.exports = { login };