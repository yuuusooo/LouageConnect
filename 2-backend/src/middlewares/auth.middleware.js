const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const ApiError = require('../utils/ApiError');

/**
 * Middleware d'authentification.
 *
 * Production : jeton JWT émis par POST /api/auth/login (« Authorization: Bearer <jeton> »).
 * Mode test local (AUTH_MODE différent de « production ») : accepte aussi
 * `Authorization: Bearer <userId>` ou le header `x-user-id: <userId>`.
 * Dans tous les cas, l'existence réelle de l'utilisateur est vérifiée dans la table `users`.
 */
async function authenticate(req, res, next) {
  try {
    const isProduction = process.env.AUTH_MODE === 'production';
    const authHeader = req.headers.authorization;
    const devHeader = req.headers['x-user-id'];
    let userId = null;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      if (!isProduction && /^\d+$/.test(token)) {
        userId = Number(token);
      } else {
        try {
          userId = jwt.verify(token, process.env.JWT_SECRET).id;
        } catch {
          return next(new ApiError(401, "Jeton d'authentification invalide ou expiré."));
        }
      }
    } else if (!isProduction && devHeader && /^\d+$/.test(String(devHeader).trim())) {
      userId = Number(String(devHeader).trim());
    }

    if (!userId || userId <= 0) {
      return next(new ApiError(401, 'Authentification requise. Connectez-vous pour continuer.'));
    }

    const [rows] = await pool.execute(
      'SELECT id, full_name, email, role FROM users WHERE id = ? LIMIT 1',
      [userId]
    );

    if (rows.length === 0) {
      return next(new ApiError(401, 'Utilisateur introuvable ou session invalide.'));
    }

    req.user = {
      id: rows[0].id,
      fullName: rows[0].full_name,
      email: rows[0].email,
      role: rows[0].role
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentification requise. Connectez-vous pour continuer.'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'Accès refusé : votre rôle ne permet pas cette action.'));
    }
    return next();
  };
}

module.exports = {
  authenticate,
  requireRole
};