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

const SQL_USER_BY_ID = `
  SELECT u.id, u.full_name, u.email, u.password_hash, u.role,
         d.id AS destination_id, d.name AS destination_name,
         s.id AS station_id, s.name AS station_name
  FROM users u
  LEFT JOIN driver_routes dr ON dr.driver_id = u.id
  LEFT JOIN destinations d ON d.id = dr.destination_id
  LEFT JOIN stations s ON s.id = d.station_id
  WHERE u.id = ?
  LIMIT 1`;

async function getProfileById(userId) {
  const [rows] = await pool.execute(SQL_USER_BY_ID, [userId]);
  if (rows.length === 0) {
    throw new ApiError(404, 'Utilisateur introuvable.');
  }
  return toUser(rows[0]);
}

/**
 * US19 — Modifier son profil (nom complet, mot de passe avec ancien mot de passe,
 * et destination desservie si l'utilisateur est chauffeur). L'e-mail n'est pas modifiable.
 * Si le chauffeur change de destination :
 *  - Bloqué (409) s'il a déjà un trajet confirmé ('accepted') sur sa ligne actuelle.
 *  - Ses propositions encore 'pending' passent à 'cancelled' et les demandes sans autre
 *    proposition en attente repassent à 'pending'.
 */
async function updateProfile(userId, { fullName, currentPassword, newPassword, destinationId }) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      'SELECT id, full_name, email, password_hash, role FROM users WHERE id = ? FOR UPDATE',
      [userId]
    );
    const userRow = rows[0];
    if (!userRow) {
      throw new ApiError(404, 'Utilisateur introuvable.');
    }

    // 1. Mise à jour du nom complet
    await connection.execute('UPDATE users SET full_name = ? WHERE id = ?', [fullName, userId]);

    // 2. Changement de mot de passe (optionnel : uniquement si newPassword est fourni)
    if (newPassword) {
      if (!currentPassword) {
        throw new ApiError(400, 'Saisissez votre mot de passe actuel pour le modifier.');
      }
      const isMatch = await bcrypt.compare(currentPassword, userRow.password_hash);
      if (!isMatch) {
        throw new ApiError(400, 'Le mot de passe actuel est incorrect.');
      }
      const nextHash = await bcrypt.hash(newPassword, 10);
      await connection.execute('UPDATE users SET password_hash = ? WHERE id = ?', [nextHash, userId]);
    }

    // 3. Mise à jour de la destination desservie pour un chauffeur
    if (userRow.role === 'driver' && destinationId !== undefined && destinationId !== null) {
      const [destRows] = await connection.execute(
        'SELECT id FROM destinations WHERE id = ? LIMIT 1',
        [destinationId]
      );
      if (destRows.length === 0) {
        throw new ApiError(400, 'La destination choisie est invalide.');
      }

      const [currentRouteRows] = await connection.execute(
        'SELECT destination_id FROM driver_routes WHERE driver_id = ? FOR UPDATE',
        [userId]
      );
      const previousDestinationId = currentRouteRows[0]?.destination_id ?? null;

      if (previousDestinationId !== destinationId) {
        // Règle 1 : Interdire le changement si une proposition est déjà acceptée (trajet confirmé)
        const [acceptedRows] = await connection.execute(
          `SELECT p.id
           FROM proposals p
           INNER JOIN trip_requests tr ON tr.id = p.trip_request_id
           WHERE p.driver_id = ?
             AND p.status = 'accepted'
             AND tr.status = 'confirmed'
           LIMIT 1`,
          [userId]
        );
        if (acceptedRows.length > 0) {
          throw new ApiError(
            409,
            'Impossible de changer de destination : vous avez déjà un trajet confirmé sur votre ligne actuelle.'
          );
        }

        // Règle 2 : Annuler les propositions encore en attente ('pending') sur l'ancienne ligne
        const [pendingProposals] = await connection.execute(
          `SELECT id, trip_request_id
           FROM proposals
           WHERE driver_id = ? AND status = 'pending'
           FOR UPDATE`,
          [userId]
        );

        if (pendingProposals.length > 0) {
          const affectedRequestIds = [...new Set(pendingProposals.map((p) => p.trip_request_id))];

          await connection.execute(
            "UPDATE proposals SET status = 'cancelled' WHERE driver_id = ? AND status = 'pending'",
            [userId]
          );

          for (const reqId of affectedRequestIds) {
            const [remaining] = await connection.execute(
              "SELECT COUNT(*) AS cnt FROM proposals WHERE trip_request_id = ? AND status = 'pending'",
              [reqId]
            );
            if (remaining[0].cnt === 0) {
              await connection.execute(
                "UPDATE trip_requests SET status = 'pending' WHERE id = ? AND status = 'proposed'",
                [reqId]
              );
            }
          }
        }

        await connection.execute(
          `INSERT INTO driver_routes (driver_id, destination_id)
           VALUES (?, ?)
           ON DUPLICATE KEY UPDATE destination_id = VALUES(destination_id)`,
          [userId, destinationId]
        );
      }
    }

    await connection.commit();

    const [updatedRows] = await connection.execute(SQL_USER_BY_ID, [userId]);
    return toUser(updatedRows[0]);
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      console.error('[Rollback]', rollbackError);
    }
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = { login, register, getProfileById, updateProfile };