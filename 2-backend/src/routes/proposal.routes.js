const express = require('express');
const proposalController = require('../controllers/proposal.controller');
const { authenticate, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

// US08 — Accepter une proposition (Passager uniquement)
router.post(
  '/:id/accept',
  authenticate,
  requireRole('passenger'),
  proposalController.accept
);

// US11 — Annuler une demande non confirmée (Passager uniquement)
router.patch('/:id/cancel', authenticate, requireRole('passenger'), proposalController.cancel);

// Demande par id : passager propriétaire (US07) ou chauffeur concerné (US06)
router.get('/:id', authenticate, proposalController.getRequestById);

// US06 — Proposer un départ (Chauffeur uniquement)
router.post('/:id/proposals', authenticate, requireRole('driver'), proposalController.create);

// US07 — Propositions reçues pour une demande (Passager uniquement)
router.get('/:id/proposals', authenticate, requireRole('passenger'), proposalController.listForRequest);

module.exports = router;