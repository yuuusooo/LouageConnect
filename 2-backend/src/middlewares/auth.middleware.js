const { pool } = require('../config/db');
const ApiError = require('../utils/ApiError');

/**
 * Middleware d'authentification.
 *
 * INTÉGRATION US02 (Connexion) :
 * Lorsque le module US02 sera livré avec jsonwebtoken :
 * 1. Installer `jsonwebtoken` (`npm install jsonwebtoken`).
 * 2. Remplacer l'extraction de `userId` ci-dessous par :
 *    const decoded = jwt.verify(token, process.env.JWT_SECRET);
 *    const userId = decoded.id;
 * 3. Passer `AUTH_MODE=production` dans `.env`.
 *
 * MODE TEST LOCAL (AUTH_MODE=dev) :
 * Accepte `Authorization: Bearer <userId>` ou le header `x-user-id: <userId>`
 * et vérifie l'existence réelle de l'utilisateur dans la table `users`.
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const devHeader = req.headers['x-user-id'];
    let userId = null;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      if (/^\d+$/.test(token)) {
        userId = Number(token);
      } else {
        // Point d'extension exact pour jwt.verify(token, process.env.JWT_SECRET) de US02
        return next(new ApiError(401, 'Jeton d\'authentification invalide ou expiré.'));
      }
    } else if (process.env.AUTH_MODE !== 'production' && devHeader && /^\d+$/.test(String(devHeader).trim())) {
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