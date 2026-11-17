const express = require('express');
const proposalController = require('../controllers/proposal.controller');
const { authenticate, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.post(
  '/:id/accept',
  authenticate,
  requireRole('passenger'),
  proposalController.accept
);

module.exports = router;