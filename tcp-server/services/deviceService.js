const deviceRegistry = require('../deviceRegistry');

function registerDevice(socket, packet) {
  if (packet?.deviceImei) {
    deviceRegistry.register(packet.deviceImei, socket);
  }
  return packet?.deviceImei || null;
}

function currentDevice(socket) {
  return deviceRegistry.getDeviceImei(socket);
}

module.exports = {
  registerDevice,
  currentDevice
};