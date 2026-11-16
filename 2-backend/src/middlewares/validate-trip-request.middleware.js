const ApiError = require('../utils/ApiError');

function validateCreateTripRequest(req, res, next) {
  const { stationId, destinationId, travelDate, travelTime, passengerCount } = req.body || {};

  // 1. Présence des 5 champs obligatoires
  if (stationId === undefined || stationId === null || stationId === '') {
    return next(new ApiError(400, 'Choisissez une station de départ.'));
  }
  if (destinationId === undefined || destinationId === null || destinationId === '') {
    return next(new ApiError(400, 'Choisissez une destination.'));
  }
  if (!travelDate || typeof travelDate !== 'string') {
    return next(new ApiError(400, 'Choisissez une date.'));
  }
  if (!travelTime || typeof travelTime !== 'string') {
    return next(new ApiError(400, 'Indiquez une heure.'));
  }
  if (passengerCount === undefined || passengerCount === null || passengerCount === '') {
    return next(new ApiError(400, 'Indiquez le nombre de passagers.'));
  }

  // 2. Types entiers positifs pour stationId et destinationId
  const parsedStationId = Number(stationId);
  const parsedDestinationId = Number(destinationId);
  if (!Number.isInteger(parsedStationId) || parsedStationId <= 0) {
    return next(new ApiError(400, 'La station de départ sélectionnée est invalide.'));
  }
  if (!Number.isInteger(parsedDestinationId) || parsedDestinationId <= 0) {
    return next(new ApiError(400, 'La destination sélectionnée est invalide.'));
  }

  // 3. Nombre de passagers : entier entre 1 et 10 (contrainte SQL chk_trip_requests_passenger_count)
  const parsedPassengerCount = Number(passengerCount);
  if (!Number.isInteger(parsedPassengerCount) || parsedPassengerCount < 1 || parsedPassengerCount > 10) {
    return next(new ApiError(400, 'Indiquez entre 1 et 10 passagers.'));
  }

  // 4. Format de la date (AAAA-MM-JJ) et validité calendaire réelle
  const dateRegex = /^(\d{4})-(\d{2})-(\d{2})$/;
  const dateMatch = travelDate.trim().match(dateRegex);
  if (!dateMatch) {
    return next(new ApiError(400, 'Le format de la date est invalide (AAAA-MM-JJ attendu).'));
  }

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);
  const candidateDate = new Date(year, month - 1, day);
  if (
    candidateDate.getFullYear() !== year ||
    candidateDate.getMonth() !== month - 1 ||
    candidateDate.getDate() !== day
  ) {
    return next(new ApiError(400, 'La date choisie n\'existe pas dans le calendrier.'));
  }

  // 5. Format de l'heure (HH:mm ou HH:mm:ss)
  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;
  const timeMatch = travelTime.trim().match(timeRegex);
  if (!timeMatch) {
    return next(new ApiError(400, 'Le format de l\'heure est invalide (HH:mm attendu).'));
  }

  const hours = Number(timeMatch[1]);
  const minutes = Number(timeMatch[2]);
  const seconds = timeMatch[3] ? Number(timeMatch[3]) : 0;

  // 6. Vérification date/heure non passée (Règle métier US03 du script SQL)
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (candidateDate < todayMidnight) {
    return next(new ApiError(400, 'La date souhaitée ne peut pas être dans le passé.'));
  }

  const requestedDateTime = new Date(year, month - 1, day, hours, minutes, seconds);
  if (requestedDateTime < now) {
    return next(new ApiError(400, 'L\'heure souhaitée pour aujourd\'hui est déjà passée.'));
  }

  // Normalisation des données validées pour le contrôleur/service
  req.validatedTripRequest = {
    stationId: parsedStationId,
    destinationId: parsedDestinationId,
    travelDate: travelDate.trim(),
    travelTime: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
    passengerCount: parsedPassengerCount
  };

  return next();
}

module.exports = {
  validateCreateTripRequest
};