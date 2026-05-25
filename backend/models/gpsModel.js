const db = require('../config/db');

async function insertPoint({ vehicleId, latitude, longitude, speed = 0, heading = 0, recordedAt = new Date(), metadata = {} }) {
  const query = `
    INSERT INTO gps_points (vehicle_id, latitude, longitude, speed, heading, recorded_at, metadata)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id, vehicle_id, latitude, longitude, speed, heading, recorded_at, metadata
  `;
  const { rows } = await db.query(query, [
    vehicleId,
    latitude,
    longitude,
    speed,
    heading,
    recordedAt,
    JSON.stringify(metadata || {})
  ]);
  return rows[0];
}

async function getLatestByVehicleId(vehicleId) {
  const query = `
    SELECT id, vehicle_id, latitude, longitude, speed, heading, recorded_at, metadata
    FROM gps_points
    WHERE vehicle_id = $1
    ORDER BY recorded_at DESC
    LIMIT 1
  `;
  const { rows } = await db.query(query, [vehicleId]);
  return rows[0] || null;
}

async function getHistoryByVehicleId(vehicleId, limit = 100) {
  const query = `
    SELECT id, vehicle_id, latitude, longitude, speed, heading, recorded_at, metadata
    FROM gps_points
    WHERE vehicle_id = $1
    ORDER BY recorded_at DESC
    LIMIT $2
  `;
  const { rows } = await db.query(query, [vehicleId, limit]);
  return rows;
}

module.exports = {
  insertPoint,
  getLatestByVehicleId,
  getHistoryByVehicleId
};