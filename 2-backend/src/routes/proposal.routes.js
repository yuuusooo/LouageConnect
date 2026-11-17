const express = require('express');
const proposalController = require('../controllers/proposal.controller');
const { authenticate, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

// US07 — Propositions reçues pour une demande (Passager uniquement)
router.get(
  '/:id/proposals',
  authenticate,
  requireRole('passenger'),
  proposalController.listForRequest
);

module.exports = router;