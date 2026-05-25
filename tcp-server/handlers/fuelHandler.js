const fuelService = require('../services/fuelService');
const deviceService = require('../services/deviceService');

async function handle(socket, packet) {
  deviceService.registerDevice(socket, packet);
  return fuelService.forwardFuelEvent(packet);
}

module.exports = {
  handle
};