const vehicleService = require('../services/vehicleService');
const response = require('../utils/responseHelper');

async function list(req, res, next) {
  try {
    const data = await vehicleService.listVehicles();
    return response.success(res, data, 'Vehicles fetched');
  } catch (error) {
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const data = await vehicleService.getVehicle(req.params.id);
    return response.success(res, data, 'Vehicle fetched');
  } catch (error) {
    return next(error);
  }
}

async function create(req, res, next) {
  try {
    const data = await vehicleService.createVehicle(req.body);
    return response.success(res, data, 'Vehicle created', 201);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  list,
  getById,
  create
};
