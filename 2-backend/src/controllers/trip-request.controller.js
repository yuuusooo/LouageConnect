const tripRequestService = require('../services/trip-request.service');

// US03 — Publier une demande de trajet (inchangé)
async function create(req, res, next) {
  try {
    const createdRequest = await tripRequestService.createTripRequest(
      req.user.id,
      req.validatedTripRequest
    );

    return res.status(201).json({
      message: 'Votre demande est publiée. Les chauffeurs peuvent vous proposer un départ.',
      data: createdRequest
    });
  } catch (error) {
    return next(error);
  }
}

// US05 — Consulter les demandes correspondant à la destination du chauffeur
async function listForDriver(req, res, next) {
  try {
    const result = await tripRequestService.getOpenRequestsForDriver(req.user.id);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}
// US04 — Suivre mes demandes (passager connecté uniquement)
async function listMine(req, res, next) {
  try {
    const requests = await tripRequestService.getTripRequestsForPassenger(req.user.id);
    return res.status(200).json({ data: requests });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  create,
  listForDriver,
  listMine
};