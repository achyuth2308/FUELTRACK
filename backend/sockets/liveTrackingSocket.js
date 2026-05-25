const { Server } = require('socket.io');
const env = require('../config/env');

let io;

function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: env.corsOrigin,
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    socket.on('subscribe:vehicle', (vehicleId) => {
      socket.join(`vehicle:${vehicleId}`);
    });

    socket.on('unsubscribe:vehicle', (vehicleId) => {
      socket.leave(`vehicle:${vehicleId}`);
    });
  });

  return io;
}

function emitTelemetryUpdate(vehicleId, payload) {
  if (io) {
    io.to(`vehicle:${vehicleId}`).emit('telemetry:update', payload);
  }
}

module.exports = {
  initSocket,
  emitTelemetryUpdate
};
