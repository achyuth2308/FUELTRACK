const telemetryService = require('../services/telemetryService');
const fuelService = require('../services/fuelService');
const deviceService = require('../services/deviceService');

async function handle(socket, packet) {
  deviceService.registerDevice(socket, packet);

  const tasks = [telemetryService.forwardTelemetry(packet)];

  if (packet.fuelLevel !== undefined && packet.fuelLevel !== null && !Number.isNaN(Number(packet.fuelLevel))) {
    tasks.push(
      fuelService.forwardFuelEvent({
        ...packet,
        fuelLevel: Number(packet.fuelLevel),
        deltaLitres: 0,
        eventType: packet.eventType || 'reading',
        recordedAt: packet.recordedAt
      })
    );
  }

  const [telemetryResult] = await Promise.all(tasks);
  return telemetryResult;
}

module.exports = {
  handle
};