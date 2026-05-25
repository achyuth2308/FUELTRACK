const { PACKET_TYPES, PROTOCOL_FORMATS } = require('../constants/protocolConstants');
const { detectProtocol } = require('./protocolDetector');
const { decodeFrame } = require('./frameDecoder');
const { parseBstAsciiPacket } = require('./bstAsciiParser');

function parseKeyValueBody(body = '', pairDelimiter = ';', valueDelimiter = '=') {
  return String(body)
    .split(pairDelimiter)
    .reduce((acc, pair) => {
      if (!pair.includes(valueDelimiter)) return acc;
      const [key, ...rest] = pair.split(valueDelimiter);
      acc[key.trim()] = rest.join(valueDelimiter).trim();
      return acc;
    }, {});
}

function normalizeType(value = '') {
  const normalized = String(value || '').trim().toUpperCase();
  if (!normalized) return null;
  if (normalized === 'HB') return PACKET_TYPES.HEARTBEAT;
  if (normalized === 'LOGIN') return PACKET_TYPES.LOGIN;
  if (normalized === 'GPS') return PACKET_TYPES.GPS;
  if (normalized === 'FUEL') return PACKET_TYPES.FUEL;
  if (normalized === 'ALERT') return PACKET_TYPES.ALERT;
  return normalized;
}

function asNumber(value, fallback = undefined) {
  if (value === undefined || value === null || value === '') return fallback;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
}

function normalize(packet, meta = {}) {
  if (packet.protocolHeader === '$10' || packet.protocolHeader === '$11') {
    return {
      ...meta,
      ...packet
    };
  }

  const type = normalizeType(packet.type || packet.packetType || packet.event);

  const base = {
    protocolFormat: meta.protocolFormat,
    checksumHex: meta.checksumHex,
    checksumValid: meta.checksumValid,
    checksumMode: meta.checksumMode,
    rawPayload: meta.rawPayload,
    type,
    deviceImei: packet.deviceImei || packet.imei || packet.device || packet.deviceId,
    recordedAt: packet.recordedAt || packet.timestamp || new Date().toISOString()
  };

  switch (type) {
    case PACKET_TYPES.LOGIN:
      return base;
    case PACKET_TYPES.HEARTBEAT:
      return {
        ...base,
        batteryVoltage: asNumber(packet.batteryVoltage || packet.battery),
        signalStrength: asNumber(packet.signalStrength || packet.signal)
      };
    case PACKET_TYPES.GPS:
      return {
        ...base,
        latitude: asNumber(packet.latitude || packet.lat),
        longitude: asNumber(packet.longitude || packet.lng || packet.lon),
        speed: asNumber(packet.speed, 0),
        heading: asNumber(packet.heading || packet.course, 0),
        ignition: packet.ignition === '1' || packet.ignition === 1 || packet.ignition === true
      };
    case PACKET_TYPES.FUEL:
      return {
        ...base,
        fuelLevel: asNumber(packet.fuelLevel || packet.fuel || packet.fuel_level),
        deltaLitres: asNumber(packet.deltaLitres || packet.delta || packet.delta_litres, 0),
        eventType: packet.eventType || packet.reason || 'reading'
      };
    case PACKET_TYPES.ALERT:
      return {
        ...base,
        alertType: String(packet.alertType || packet.code || 'GENERIC').toUpperCase(),
        message: packet.message,
        severity: packet.severity
      };
    default:
      return {
        ...base,
        ...packet
      };
  }
}

function parseJsonPayload(payload, meta) {
  return normalize(JSON.parse(payload), meta);
}

function parsePipePayload(payload, meta) {
  const [deviceImei, type, body = ''] = payload.split('|');
  const data = parseKeyValueBody(body, ';', '=');
  return normalize({ deviceImei, type, ...data }, meta);
}

function parseKvPayload(payload, meta) {
  const data = parseKeyValueBody(payload, ';', '=');
  return normalize(data, meta);
}

function parsePacket(rawBuffer) {
  const raw = rawBuffer.toString().trim();
  if (!raw) return null;

  const protocolFormat = detectProtocol(raw);
  const frame = decodeFrame(raw, protocolFormat);
  const meta = {
    protocolFormat,
    checksumHex: frame.checksumHex,
    checksumValid: frame.checksumValid,
    checksumMode: frame.checksumMode,
    rawPayload: frame.payload
  };

  switch (protocolFormat) {
    case PROTOCOL_FORMATS.BST_ASCII:
      return parseBstAsciiPacket(frame.payload, meta);
    case PROTOCOL_FORMATS.JSON:
      return parseJsonPayload(frame.payload, meta);
    case PROTOCOL_FORMATS.PIPE:
      return parsePipePayload(frame.payload, meta);
    case PROTOCOL_FORMATS.KV:
      return parseKvPayload(frame.payload, meta);
    case PROTOCOL_FORMATS.HEX: {
      const nestedFormat = detectProtocol(frame.payload);
      if (nestedFormat === PROTOCOL_FORMATS.BST_ASCII) {
        return parseBstAsciiPacket(frame.payload, { ...meta, protocolFormat: `${protocolFormat}:${nestedFormat}` });
      }
      if (nestedFormat === PROTOCOL_FORMATS.JSON) {
        return parseJsonPayload(frame.payload, { ...meta, protocolFormat: `${protocolFormat}:${nestedFormat}` });
      }
      if (nestedFormat === PROTOCOL_FORMATS.PIPE) {
        return parsePipePayload(frame.payload, { ...meta, protocolFormat: `${protocolFormat}:${nestedFormat}` });
      }
      if (nestedFormat === PROTOCOL_FORMATS.KV) {
        return parseKvPayload(frame.payload, { ...meta, protocolFormat: `${protocolFormat}:${nestedFormat}` });
      }
      return normalize({ type: 'UNKNOWN', raw: frame.payload }, meta);
    }
    default:
      return normalize({ type: 'UNKNOWN', raw }, meta);
  }
}

module.exports = {
  parsePacket,
  parseKeyValueBody,
  normalizeType
};