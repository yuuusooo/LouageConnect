const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const ApiError = require('../utils/ApiError');

const DUPLICATE_EMAIL_MESSAGE = 'Un compte existe déjà avec cette adresse e-mail.';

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

/**
 * US01 : crée un compte passager ou chauffeur.
 * Les données arrivent déjà validées et normalisées par le contrôleur.
 * users + driver_routes sont insérés dans une seule transaction.
 */
async function register({ role, fullName, email, password, destinationId }) {
  const passwordHash = await bcrypt.hash(password, 10);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    if (role === 'driver') {
      const [destinations] = await connection.execute(
        'SELECT id FROM destinations WHERE id = ?',
        [destinationId]
      );
      if (destinations.length === 0) {
        throw new ApiError(400, 'Choisissez votre destination.');
      }
    }

    const [existing] = await connection.execute(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    if (existing.length > 0) {
      throw new ApiError(409, DUPLICATE_EMAIL_MESSAGE);
    }

    const [result] = await connection.execute(
      'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [fullName, email, passwordHash, role]
    );

    if (role === 'driver') {
      await connection.execute(
        'INSERT INTO driver_routes (driver_id, destination_id) VALUES (?, ?)',
        [result.insertId, destinationId]
      );
    }

    await connection.commit();

    const [rows] = await connection.execute(SQL_USER_BY_EMAIL, [email]);
    return toUser(rows[0]);
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      console.error('[Rollback]', rollbackError);
    }
    // Deux inscriptions simultanées avec le même e-mail : l'index UNIQUE tranche
    if (error && error.code === 'ER_DUP_ENTRY') {
      throw new ApiError(409, DUPLICATE_EMAIL_MESSAGE);
    }
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = { login, register };