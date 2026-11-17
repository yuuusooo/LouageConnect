const authService = require('../services/auth.service');
const ApiError = require('../utils/ApiError');

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      throw new ApiError(400, "Renseignez l'adresse e-mail et le mot de passe.");
    }
    const result = await authService.login(email.trim(), password);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = { login };