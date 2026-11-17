const { pool } = require('../config/db');
const ApiError = require('../utils/ApiError'); // On importe son gestionnaire d'erreur

// US08 - Accepter une proposition
exports.accept = async (req, res, next) => {
  const proposalId = req.params.id;
  const userId = req.user.id; // Vient de son middleware authenticate

  try {
    // 1. Vérifier que la proposition est en attente et appartient à une demande de CE passager
    const [proposals] = await pool.query(
      `SELECT p.id, p.trip_request_id, t.passenger_id, p.status, p.departure_time, u.full_name as driver_name 
       FROM proposals p 
       JOIN trip_requests t ON p.trip_request_id = t.id 
       JOIN users u ON p.driver_id = u.id
       WHERE p.id = ? AND p.status = 'pending'`,
      [proposalId]
    );

    if (proposals.length === 0) {
      return next(new ApiError(404, "Proposition introuvable ou déjà traitée."));
    }

    const proposal = proposals[0];

    if (proposal.passenger_id !== userId) {
      return next(new ApiError(403, "Vous n'êtes pas autorisé à accepter cette proposition."));
    }

    // 2. Mettre à jour les statuts
    await Promise.all([
      pool.query(`UPDATE proposals SET status = 'accepted' WHERE id = ?`, [proposalId]),
      pool.query(`UPDATE proposals SET status = 'not_selected' WHERE trip_request_id = ? AND id != ?`, [proposal.trip_request_id, proposalId]),
      pool.query(`UPDATE trip_requests SET status = 'confirmed' WHERE id = ?`, [proposal.trip_request_id])
    ]);

    res.status(200).json({ 
      message: "Votre trajet est confirmé.",
      proposal: { ...proposal, status: 'accepted' }
    });

  } catch (error) {
    return next(error); // Laisse son error.middleware.js gérer l'erreur
  }
};