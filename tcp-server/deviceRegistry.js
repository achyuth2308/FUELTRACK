const imeiToSocket = new Map();
const socketToImei = new Map();

function register(deviceImei, socket) {
  imeiToSocket.set(deviceImei, socket);
  socketToImei.set(socket, deviceImei);
}

function getSocket(deviceImei) {
  return imeiToSocket.get(deviceImei) || null;
}

function getDeviceImei(socket) {
  return socketToImei.get(socket) || null;
}

function unregisterBySocket(socket) {
  const deviceImei = socketToImei.get(socket);
  if (deviceImei) {
    imeiToSocket.delete(deviceImei);
    socketToImei.delete(socket);
  }
}

module.exports = {
  register,
  getSocket,
  getDeviceImei,
  unregisterBySocket
};
