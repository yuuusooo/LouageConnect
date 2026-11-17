const authService = require('../services/auth.service');
const ApiError = require('../utils/ApiError');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGISTER_ROLES = ['passenger', 'driver']; // 'admin' jamais accepté à l'inscription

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

/** US01 : POST /api/auth/register */
async function register(req, res, next) {
  try {
    const { role, fullName, email, password, destinationId } = req.body || {};

    if (!REGISTER_ROLES.includes(role)) {
      throw new ApiError(400, 'Choisissez votre rôle.');
    }
    if (typeof fullName !== 'string' || !fullName.trim()) {
      throw new ApiError(400, 'Renseignez votre nom complet.');
    }
    if (fullName.trim().length > 100) {
      throw new ApiError(400, 'Le nom complet doit contenir au maximum 100 caractères.');
    }
    if (
      typeof email !== 'string' ||
      !EMAIL_REGEX.test(email.trim()) ||
      email.trim().length > 150
    ) {
      throw new ApiError(400, 'Saisissez une adresse e-mail valide.');
    }
    if (typeof password !== 'string' || password.length < 8) {
      throw new ApiError(400, 'Le mot de passe doit contenir au moins 8 caractères.');
    }
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new ApiError(400, 'Le mot de passe doit contenir au maximum 72 caractères.');
    }

    let destId = null;
    if (role === 'driver') {
      destId = Number(destinationId);
      if (!Number.isInteger(destId) || destId <= 0) {
        throw new ApiError(400, 'Choisissez votre destination.');
      }
    }

    const user = await authService.register({
      role,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
      destinationId: destId
    });
    return res.status(201).json({ user });
  } catch (error) {
    return next(error);
  }
}

module.exports = { login, register };