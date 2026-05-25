const fuelService = require('../services/fuelService');
const response = require('../utils/responseHelper');

async function listByVehicle(req, res, next) {
  try {
    const data = await fuelService.listFuelEvents(req.params.vehicleId);
    return response.success(res, data, 'Fuel events fetched');
  } catch (error) {
    return next(error);
  }
}

async function ingest(req, res, next) {
  try {
    const data = await fuelService.ingestFuelEvent(req.body);
    return response.success(res, data, 'Fuel event ingested', 201);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listByVehicle,
  ingest
};
