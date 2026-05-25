const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const net = require('net');
const socketManager = require('./socketManager');
const deviceRegistry = require('./deviceRegistry');
const { parsePacket } = require('./parsers/bstplParser');
const { validatePacket } = require('./parsers/packetValidator');
const gpsHandler = require('./handlers/gpsHandler');
const fuelHandler = require('./handlers/fuelHandler');
const alertHandler = require('./handlers/alertHandler');
const heartbeatHandler = require('./handlers/heartbeatHandler');
const commandService = require('./services/commandService');
const { PACKET_TYPES, RESPONSE } = require('./constants/protocolConstants');
const logger = require('./utils/logger');

const TCP_PORT = Number(process.env.TCP_PORT || 5000);

const routeMap = {
  [PACKET_TYPES.LOGIN]: heartbeatHandler,
  [PACKET_TYPES.HEARTBEAT]: heartbeatHandler,
  [PACKET_TYPES.GPS]: gpsHandler,
  [PACKET_TYPES.FUEL]: fuelHandler,
  [PACKET_TYPES.ALERT]: alertHandler
};

function extractMessages(buffer = '') {
  const messages = [];
  let working = buffer;

  while (true) {
    const newlineIndex = working.indexOf('\n');
    const footerIndex = working.indexOf('#');
    const indices = [newlineIndex, footerIndex].filter((index) => index !== -1);

    if (!indices.length) {
      break;
    }

    const delimiterIndex = Math.min(...indices);
    const includeDelimiter = footerIndex !== -1 && footerIndex === delimiterIndex;
    const endIndex = includeDelimiter ? delimiterIndex + 1 : delimiterIndex;
    const message = working.slice(0, endIndex).replace(/\r/g, '').trim();

    if (message) {
      messages.push(message);
    }

    working = working.slice(delimiterIndex + 1);
  }

  return {
    messages,
    remainder: working
  };
}

async function routePacket(socket, packet) {
  const handler = routeMap[packet.type];
  if (!handler) {
    throw new Error(`Unsupported packet type ${packet.type}`);
  }
  return handler.handle(socket, packet);
}

const server = net.createServer((socket) => {
  socketManager.add(socket);
  socket.buffer = '';

  logger.info('Device connected', {
    remoteAddress: socket.remoteAddress,
    remotePort: socket.remotePort,
    activeConnections: socketManager.count()
  });

  socket.on('data', async (chunk) => {
    socket.buffer += chunk.toString();
    const { messages, remainder } = extractMessages(socket.buffer);
    socket.buffer = remainder;

    for (const rawMessage of messages) {
      try {
        const packet = parsePacket(Buffer.from(rawMessage));
        const validation = validatePacket(packet);

        if (!validation.valid) {
          logger.error('Packet validation failed', {
            rawMessage,
            reason: validation.reason,
            packet
          });
          socket.write(RESPONSE.NACK);
          continue;
        }

        if (packet.checksumValid === false) {
          logger.error('Packet checksum validation failed', {
            rawMessage,
            packet
          });
          socket.write(RESPONSE.NACK);
          continue;
        }

        await routePacket(socket, packet);

        logger.info('Packet processed', {
          type: packet.type,
          deviceImei: packet.deviceImei,
          protocolFormat: packet.protocolFormat,
          protocolHeader: packet.protocolHeader,
          checksumMode: packet.checksumMode
        });

        socket.write(RESPONSE.ACK);

        try {
          await commandService.dispatchPendingCommands(socket, packet.deviceImei);
        } catch (commandError) {
          logger.error('Pending command dispatch error', {
            deviceImei: packet.deviceImei,
            error: commandError.message
          });
        }
      } catch (error) {
        logger.error('Packet processing failed', { error: error.message, rawMessage });
        socket.write(RESPONSE.NACK);
      }
    }
  });

  socket.on('close', () => {
    const deviceImei = deviceRegistry.getDeviceImei(socket);
    deviceRegistry.unregisterBySocket(socket);
    socketManager.remove(socket);
    logger.info('Device disconnected', { deviceImei, activeConnections: socketManager.count() });
  });

  socket.on('error', (error) => {
    logger.error('Socket error', { error: error.message });
  });
});

server.listen(TCP_PORT, '0.0.0.0', () => {
  logger.info(`TCP server started on port ${TCP_PORT}`);
});