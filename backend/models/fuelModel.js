const db = require('../config/db');

async function insertEvent({ vehicleId, fuelLevel, deltaLitres = 0, eventType = 'reading', recordedAt = new Date(), metadata = {} }) {
  const query = `
    INSERT INTO fuel_events (vehicle_id, fuel_level, delta_litres, event_type, recorded_at, metadata)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id, vehicle_id, fuel_level, delta_litres, event_type, recorded_at, metadata
  `;
  const { rows } = await db.query(query, [
    vehicleId,
    fuelLevel,
    deltaLitres,
    eventType,
    recordedAt,
    JSON.stringify(metadata || {})
  ]);
  return rows[0];
}

async function listByVehicleId(vehicleId, limit = 100) {
  const query = `
    SELECT id, vehicle_id, fuel_level, delta_litres, event_type, recorded_at, metadata
    FROM fuel_events
    WHERE vehicle_id = $1
    ORDER BY recorded_at DESC
    LIMIT $2
  `;
  const { rows } = await db.query(query, [vehicleId, limit]);
  return rows;
}

module.exports = {
  insertEvent,
  listByVehicleId
};