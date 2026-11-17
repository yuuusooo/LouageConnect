const ApiError = require('../utils/ApiError');

function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route introuvable : ${req.method} ${req.originalUrl}`));
}

function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      message: err.message,
      ...(err.details ? { details: err.details } : {})
    });
  }

  // Gestion propre des contraintes MySQL 8.0
  if (err && err.code) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({
        message: 'Référence invalide : la station, la destination ou l\'utilisateur n\'existe pas.'
      });
    }
    if (err.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
      return res.status(400).json({
        message: 'Le nombre de passagers doit être compris entre 1 et 10.'
      });
    }
    if (err.code === 'ECONNREFUSED' || err.code === 'PROTOCOL_CONNECTION_LOST') {
      return res.status(503).json({
        message: 'Connexion à la base de données MySQL indisponible.'
      });
    }
  }

  console.error('[Erreur serveur]', err);
  return res.status(500).json({
    message: 'Une erreur interne du serveur est survenue.'
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};