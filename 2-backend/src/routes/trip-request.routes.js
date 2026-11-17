const express = require('express');
const tripRequestController = require('../controllers/trip-request.controller');
const { authenticate, requireRole } = require('../middlewares/auth.middleware');
const { validateCreateTripRequest } = require('../middlewares/validate-trip-request.middleware');

const router = express.Router();

// US03 — Publier une demande de trajet (Passager uniquement)
router.post(
  '/',
  authenticate,
  requireRole('passenger'),
  validateCreateTripRequest,
  tripRequestController.create
);

// US05 — Consulter les demandes correspondant aux destinations du chauffeur (prêt pour la suite)
router.get(
  '/driver',
  authenticate,
  requireRole('driver'),
  tripRequestController.listForDriver
);
// US04 — Suivre mes demandes (Passager uniquement)
router.get(
  '/mine',
  authenticate,
  requireRole('passenger'),
  tripRequestController.listMine
);
module.exports = router;