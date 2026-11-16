const express = require('express');
const referenceController = require('../controllers/reference.controller');

const router = express.Router();

// GET /api/stations
router.get('/stations', referenceController.listStations);

// GET /api/destinations (supporte ?stationId=1)
router.get('/destinations', referenceController.listDestinations);

module.exports = router;