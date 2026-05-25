function parseAlert(packet) {
  const codeMap = {
    LOW_FUEL: { severity: 'high', message: 'Fuel dropped below threshold' },
    TAMPER: { severity: 'critical', message: 'Possible device tamper detected' },
    POWER_LOSS: { severity: 'high', message: 'External power disconnected' },
    IGNITION_ON: { severity: 'low', message: 'Ignition turned on' },
    IGNITION_OFF: { severity: 'low', message: 'Ignition turned off' },
    MAIN_BATTERY_CONNECTED: { severity: 'low', message: 'Main battery connected' },
    MAIN_BATTERY_DISCONNECTED: { severity: 'high', message: 'Main battery disconnected' },
    BATTERY_LOW: { severity: 'high', message: 'Internal battery is low' },
    BOX_CLOSE: { severity: 'medium', message: 'VTS box closed' },
    BOX_OPEN: { severity: 'critical', message: 'VTS box opened' },
    GEO_FENCE_IN: { severity: 'medium', message: 'Vehicle entered geofence' },
    GEO_FENCE_OUT: { severity: 'medium', message: 'Vehicle exited geofence' }
  };

  const mapped = codeMap[packet.alertType] || { severity: 'medium', message: packet.message || 'Device alert received' };

  return {
    ...packet,
    severity: packet.severity || mapped.severity,
    message: packet.message || mapped.message
  };
}

module.exports = {
  parseAlert
};