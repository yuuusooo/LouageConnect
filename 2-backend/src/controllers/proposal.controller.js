const proposalService = require('../services/proposal.service');
const ApiError = require('../utils/ApiError');

const MAX_SEATS = 10;

function parseId(value) {
  if (!/^\d+$/.test(String(value))) {
    throw new ApiError(404, 'Cette demande est introuvable.');
  }
  return Number(value);
}

/** Vérifie le corps envoyé par le formulaire US06 (mêmes messages que l'interface). */
function parseProposalBody(body) {
  const { departureTime, availableSeats } = body || {};

  if (departureTime === undefined || departureTime === null || departureTime === '') {
    throw new ApiError(400, 'Indiquez une heure de départ.');
  }
  if (typeof departureTime !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(departureTime)) {
    throw new ApiError(400, 'Indiquez une heure de départ valide.');
  }
  if (availableSeats === undefined || availableSeats === null || availableSeats === '') {
    throw new ApiError(400, 'Indiquez le nombre de places.');
  }
  const seats = Number(availableSeats);
  if (!Number.isInteger(seats) || seats < 1 || seats > MAX_SEATS) {
    throw new ApiError(400, `Indiquez entre 1 et ${MAX_SEATS} places.`);
  }
  return { departureTime, availableSeats: seats };
}

// Demande par id (passager propriétaire ou chauffeur concerné)
async function getRequestById(req, res, next) {
  try {
    const tripRequest = await proposalService.getTripRequestForUser(req.user, parseId(req.params.id));
    return res.status(200).json(tripRequest);
  } catch (error) {
    return next(error);
  }
}

// US06 — Proposer un départ
async function create(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const data = parseProposalBody(req.body);
    const proposal = await proposalService.createProposal(req.user.id, id, data);
    return res.status(201).json(proposal);
  } catch (error) {
    return next(error);
  }
}

// US07 — Consulter les propositions reçues
async function listForRequest(req, res, next) {
  try {
    const result = await proposalService.getProposalsForPassengerRequest(
      req.user.id,
      parseId(req.params.id)
    );
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

// US09 — Suivre mes propositions et confirmations (Chauffeur uniquement)
async function listForDriver(req, res, next) {
  try {
    const items = await proposalService.getProposalsForDriver(req.user.id);
    return res.status(200).json(items);
  } catch (error) {
    return next(error);
  }
}

module.exports = { getRequestById, create, listForRequest, listForDriver };