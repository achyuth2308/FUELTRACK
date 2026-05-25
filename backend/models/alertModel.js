const db = require('../config/db');

async function insertAlert({ vehicleId, alertType, message, severity = 'medium', recordedAt = new Date(), metadata = {} }) {
  const query = `
    INSERT INTO alerts (vehicle_id, alert_type, message, severity, recorded_at, metadata)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id, vehicle_id, alert_type, message, severity, recorded_at, metadata
  `;
  const { rows } = await db.query(query, [
    vehicleId,
    alertType,
    message,
    severity,
    recordedAt,
    JSON.stringify(metadata || {})
  ]);
  return rows[0];
}

async function listByVehicleId(vehicleId = null, limit = 100) {
  if (vehicleId) {
    const query = `
      SELECT id, vehicle_id, alert_type, message, severity, recorded_at, metadata
      FROM alerts
      WHERE vehicle_id = $1
      ORDER BY recorded_at DESC
      LIMIT $2
    `;
    const { rows } = await db.query(query, [vehicleId, limit]);
    return rows;
  }

  const { rows } = await db.query(
    `SELECT id, vehicle_id, alert_type, message, severity, recorded_at, metadata FROM alerts ORDER BY recorded_at DESC LIMIT $1`,
    [limit]
  );
  return rows;
}

module.exports = {
  insertAlert,
  listByVehicleId
};