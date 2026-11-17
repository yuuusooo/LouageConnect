const referenceService = require('../services/reference.service');
const ApiError = require('../utils/ApiError');

async function listStations(req, res, next) {
  try {
    const stations = await referenceService.getAllStations();
    return res.status(200).json(stations);
  } catch (error) {
    return next(error);
  }
}

async function listDestinations(req, res, next) {
  try {
    let stationId = null;
    if (req.query.stationId !== undefined) {
      stationId = Number(req.query.stationId);
      if (!Number.isInteger(stationId) || stationId <= 0) {
        return next(new ApiError(400, 'Le paramètre stationId doit être un entier positif.'));
      }
    }

    const destinations = await referenceService.getDestinations(stationId);
    return res.status(200).json(destinations);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listStations,
  listDestinations
};