const proposalService = require('../services/proposal.service');
const ApiError = require('../utils/ApiError');

// US07 — Consulter les propositions reçues pour une demande
async function listForRequest(req, res, next) {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      throw new ApiError(400, 'Identifiant de demande invalide.');
    }
    const result = await proposalService.getProposalsForPassengerRequest(
      req.user.id,
      Number(req.params.id)
    );
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = { listForRequest };