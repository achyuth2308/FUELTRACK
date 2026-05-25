const vehicleModel = require('../models/vehicleModel');

async function listVehicles() {
  return vehicleModel.getAll();
}

async function getVehicle(id) {
  const vehicle = await vehicleModel.getById(id);
  if (!vehicle) {
    const error = new Error('Vehicle not found');
    error.statusCode = 404;
    throw error;
  }
  return vehicle;
}

async function createVehicle(payload) {
  return vehicleModel.create(payload);
}

module.exports = {
  listVehicles,
  getVehicle,
  createVehicle
};
