const express = require('express');
const { authenticate, requireRole } = require('../middlewares/auth.middleware');
const adminController = require('../controllers/admin.controller');

const router = express.Router();

// US12 : tableau de bord (administrateur uniquement)
router.get('/dashboard', authenticate, requireRole('admin'), adminController.getDashboard);

module.exports = router;