module.exports = {
  PACKET_TYPES: {
    LOGIN: 'LOGIN',
    HEARTBEAT: 'HEARTBEAT',
    GPS: 'GPS',
    FUEL: 'FUEL',
    ALERT: 'ALERT'
  },
  PROTOCOL_FORMATS: {
    JSON: 'JSON',
    PIPE: 'PIPE',
    KV: 'KV',
    HEX: 'HEX',
    BST_ASCII: 'BST_ASCII',
    UNKNOWN: 'UNKNOWN'
  },
  BST_HEADERS: {
    DATA: '$10',
    ALERT: '$11'
  },
  RESPONSE: {
    ACK: 'ACK\n',
    NACK: 'NACK\n'
  },
  FIELD_REQUIREMENTS: {
    LOGIN: ['deviceImei'],
    HEARTBEAT: ['deviceImei'],
    GPS: ['deviceImei', 'latitude', 'longitude'],
    FUEL: ['deviceImei', 'fuelLevel'],
    ALERT: ['deviceImei', 'alertType']
  }
};