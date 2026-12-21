const adminService = require('../services/admin.service');

async function getDashboard(req, res, next) {
  try {
    const dashboard = await adminService.getDashboard();
    res.status(200).json(dashboard);
  } catch (err) {
    next(err);
  }
}

module.exports = { getDashboard };