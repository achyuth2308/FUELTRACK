const telemetryService = require('../services/telemetryService');
const deviceService = require('../services/deviceService');
const { parseAlert } = require('../parsers/alertParser');

async function handle(socket, packet) {
  deviceService.registerDevice(socket, packet);
  const normalized = parseAlert(packet);
  return telemetryService.forwardAlert(normalized);
}

module.exports = {
  handle
};