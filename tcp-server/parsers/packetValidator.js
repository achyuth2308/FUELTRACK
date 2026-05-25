const { PACKET_TYPES, FIELD_REQUIREMENTS } = require('../constants/protocolConstants');
const { isValidCoordinate } = require('../utils/gpsUtils');

function validatePacket(packet) {
  if (!packet || typeof packet !== 'object') {
    return { valid: false, reason: 'Packet is empty or invalid' };
  }

  if (!packet.type || !Object.values(PACKET_TYPES).includes(packet.type)) {
    return { valid: false, reason: `Unsupported packet type: ${packet.type}` };
  }

  const requiredFields = FIELD_REQUIREMENTS[packet.type] || [];
  const missing = requiredFields.filter((field) => packet[field] === undefined || packet[field] === null || packet[field] === '');

  if (missing.length) {
    return { valid: false, reason: `Missing required fields: ${missing.join(', ')}` };
  }

  if (packet.type === PACKET_TYPES.GPS && !isValidCoordinate(packet.latitude, packet.longitude)) {
    return { valid: false, reason: 'Invalid GPS coordinates' };
  }

  if (packet.type === PACKET_TYPES.FUEL && Number.isNaN(Number(packet.fuelLevel))) {
    return { valid: false, reason: 'Invalid fuelLevel value' };
  }

  return { valid: true };
}

module.exports = {
  validatePacket
};