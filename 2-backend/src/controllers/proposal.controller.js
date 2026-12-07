const { pool } = require('../config/db');
const ApiError = require('../utils/ApiError');
const proposalService = require('../services/proposal.service');
const tripRequestService = require('../services/trip-request.service');

const MAX_SEATS = 10;

function parseId(value) {
  if (!/^\d+$/.test(String(value))) {
    throw new ApiError(404, 'Cette demande est introuvable.');
  }
  return Number(value);
}

function parseProposalId(value) {
  if (!/^\d+$/.test(String(value))) {
    throw new ApiError(404, 'Proposition introuvable.');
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

// ==========================================
// US08 (Accepter une proposition)
// ==========================================
const accept = async (req, res, next) => {
  const proposalId = req.params.id;
  const userId = req.user.id;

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
      pool.query(`UPDATE proposals SET status = 'accepted' WHERE id = ? AND status = 'pending'`, [proposalId]),
      pool.query(`UPDATE proposals SET status = 'not_selected' WHERE trip_request_id = ? AND id != ? AND status = 'pending'`, [proposal.trip_request_id, proposalId]),
      pool.query(`UPDATE trip_requests SET status = 'confirmed' WHERE id = ?`, [proposal.trip_request_id])
    ]);

    res.status(200).json({ 
      message: "Votre trajet est confirmé.",
      proposal: { ...proposal, status: 'accepted' }
    });

  } catch (error) {
    return next(error);
  }
};

// US09 — Suivre mes propositions et confirmations (Chauffeur uniquement)
async function listForDriver(req, res, next) {
  try {
    const items = await proposalService.getProposalsForDriver(req.user.id);
    return res.status(200).json(items);
  } catch (error) {
    return next(error);
  }
}

// ==========================================
// US10 — Refuser une proposition (Passager uniquement)
// ==========================================
async function refuse(req, res, next) {
  try {
    const proposalId = parseId(req.params.id);
    const updatedProposal = await proposalService.refuseProposal(req.user.id, proposalId);
    return res.status(200).json({
      message: 'La proposition a été refusée.',
      proposal: updatedProposal
    });
  } catch (error) {
    return next(error);
  }
}

// ==========================================
// US11 — Annuler une demande non confirmée (Passager uniquement)
// ==========================================
async function cancel(req, res, next) {
  try {
    const requestId = parseId(req.params.id);
    const request = await tripRequestService.cancelTripRequest(req.user.id, requestId);
    return res.status(200).json({
      message: 'La demande a été annulée.',
      request
    });
  } catch (error) {
    return next(error);
  }
}

// ==========================================
// US13 — Annuler une proposition envoyée (Chauffeur uniquement)
// ==========================================
async function cancelByDriver(req, res, next) {
  try {
    const proposal = await proposalService.cancelProposalByDriver(req.user.id, parseProposalId(req.params.id));
    return res.status(200).json(proposal);
  } catch (error) {
    return next(error);
  }
}

// EXPORTS (Un unique export global propre)
module.exports = {
  getRequestById,
  create,
  listForRequest,
  accept,
  refuse,
  listForDriver,
  cancel,
  cancelByDriver
};