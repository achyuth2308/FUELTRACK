const alertService = require('../services/alertService');
const response = require('../utils/responseHelper');

async function list(req, res, next) {
  try {
    const data = await alertService.listAlerts(req.query.vehicleId);
    return response.success(res, data, 'Alerts fetched');
  } catch (error) {
    return next(error);
  }
}

async function ingest(req, res, next) {
  try {
    const data = await alertService.ingestAlert(req.body);
    return response.success(res, data, 'Alert ingested', 201);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  list,
  ingest
};
