const db = require('../config/db');

async function upsertState({
    vehicleId,
    deviceImei,
    recordedAt = null,
    packetType,
    latitude = null,
    longitude = null,
    speed = null,
    heading = null,
    fuelLevel = null,
    ignition = null,
    satellites = null,
    gsmSignal = null,
    mainPowerVoltage = null,
    mainBatteryStatus = null,
    engineStatus = null,
    liveHistoryStatus = null,
    lastAlertType = null,
    metadata = {}
}) {
    const query = `
    INSERT INTO vehicle_latest_state (
      vehicle_id,
      device_imei,
      last_seen_at,
      last_packet_recorded_at,
      last_packet_type,
      latitude,
      longitude,
      speed,
      heading,
      fuel_level,
      ignition,
      satellites,
      gsm_signal,
      main_power_voltage,
      main_battery_status,
      engine_status,
      live_history_status,
      last_alert_type,
      metadata,
      updated_at
    )
    VALUES (
      $1, $2, NOW(), $3, $4, $5, $6, $7, $8, $9,
      $10, $11, $12, $13, $14, $15, $16, $17, $18, NOW()
    )
    ON CONFLICT (vehicle_id)
    DO UPDATE SET
      device_imei = EXCLUDED.device_imei,
      last_seen_at = NOW(),
      updated_at = NOW(),
      last_packet_recorded_at = GREATEST(vehicle_latest_state.last_packet_recorded_at, EXCLUDED.last_packet_recorded_at),
      last_packet_type = CASE
        WHEN vehicle_latest_state.last_packet_recorded_at IS NULL OR EXCLUDED.last_packet_recorded_at >= vehicle_latest_state.last_packet_recorded_at
          THEN EXCLUDED.last_packet_type
        ELSE vehicle_latest_state.last_packet_type
      END,
      latitude = CASE
        WHEN vehicle_latest_state.last_packet_recorded_at IS NULL OR EXCLUDED.last_packet_recorded_at >= vehicle_latest_state.last_packet_recorded_at
          THEN COALESCE(EXCLUDED.latitude, vehicle_latest_state.latitude)
        ELSE vehicle_latest_state.latitude
      END,
      longitude = CASE
        WHEN vehicle_latest_state.last_packet_recorded_at IS NULL OR EXCLUDED.last_packet_recorded_at >= vehicle_latest_state.last_packet_recorded_at
          THEN COALESCE(EXCLUDED.longitude, vehicle_latest_state.longitude)
        ELSE vehicle_latest_state.longitude
      END,
      speed = CASE
        WHEN vehicle_latest_state.last_packet_recorded_at IS NULL OR EXCLUDED.last_packet_recorded_at >= vehicle_latest_state.last_packet_recorded_at
          THEN COALESCE(EXCLUDED.speed, vehicle_latest_state.speed)
        ELSE vehicle_latest_state.speed
      END,
      heading = CASE
        WHEN vehicle_latest_state.last_packet_recorded_at IS NULL OR EXCLUDED.last_packet_recorded_at >= vehicle_latest_state.last_packet_recorded_at
          THEN COALESCE(EXCLUDED.heading, vehicle_latest_state.heading)
        ELSE vehicle_latest_state.heading
      END,
      fuel_level = CASE
        WHEN vehicle_latest_state.last_packet_recorded_at IS NULL OR EXCLUDED.last_packet_recorded_at >= vehicle_latest_state.last_packet_recorded_at
          THEN COALESCE(EXCLUDED.fuel_level, vehicle_latest_state.fuel_level)
        ELSE vehicle_latest_state.fuel_level
      END,
      ignition = CASE
        WHEN vehicle_latest_state.last_packet_recorded_at IS NULL OR EXCLUDED.last_packet_recorded_at >= vehicle_latest_state.last_packet_recorded_at
          THEN COALESCE(EXCLUDED.ignition, vehicle_latest_state.ignition)
        ELSE vehicle_latest_state.ignition
      END,
      satellites = CASE
        WHEN vehicle_latest_state.last_packet_recorded_at IS NULL OR EXCLUDED.last_packet_recorded_at >= vehicle_latest_state.last_packet_recorded_at
          THEN COALESCE(EXCLUDED.satellites, vehicle_latest_state.satellites)
        ELSE vehicle_latest_state.satellites
      END,
      gsm_signal = CASE
        WHEN vehicle_latest_state.last_packet_recorded_at IS NULL OR EXCLUDED.last_packet_recorded_at >= vehicle_latest_state.last_packet_recorded_at
          THEN COALESCE(EXCLUDED.gsm_signal, vehicle_latest_state.gsm_signal)
        ELSE vehicle_latest_state.gsm_signal
      END,
      main_power_voltage = CASE
        WHEN vehicle_latest_state.last_packet_recorded_at IS NULL OR EXCLUDED.last_packet_recorded_at >= vehicle_latest_state.last_packet_recorded_at
          THEN COALESCE(EXCLUDED.main_power_voltage, vehicle_latest_state.main_power_voltage)
        ELSE vehicle_latest_state.main_power_voltage
      END,
      main_battery_status = CASE
        WHEN vehicle_latest_state.last_packet_recorded_at IS NULL OR EXCLUDED.last_packet_recorded_at >= vehicle_latest_state.last_packet_recorded_at
          THEN COALESCE(EXCLUDED.main_battery_status, vehicle_latest_state.main_battery_status)
        ELSE vehicle_latest_state.main_battery_status
      END,
      engine_status = CASE
        WHEN vehicle_latest_state.last_packet_recorded_at IS NULL OR EXCLUDED.last_packet_recorded_at >= vehicle_latest_state.last_packet_recorded_at
          THEN COALESCE(EXCLUDED.engine_status, vehicle_latest_state.engine_status)
        ELSE vehicle_latest_state.engine_status
      END,
      live_history_status = CASE
        WHEN vehicle_latest_state.last_packet_recorded_at IS NULL OR EXCLUDED.last_packet_recorded_at >= vehicle_latest_state.last_packet_recorded_at
          THEN COALESCE(EXCLUDED.live_history_status, vehicle_latest_state.live_history_status)
        ELSE vehicle_latest_state.live_history_status
      END,
      last_alert_type = CASE
        WHEN EXCLUDED.last_alert_type IS NOT NULL AND (
          vehicle_latest_state.last_packet_recorded_at IS NULL OR EXCLUDED.last_packet_recorded_at >= vehicle_latest_state.last_packet_recorded_at
        ) THEN EXCLUDED.last_alert_type
        ELSE vehicle_latest_state.last_alert_type
      END,
      metadata = CASE
        WHEN vehicle_latest_state.last_packet_recorded_at IS NULL OR EXCLUDED.last_packet_recorded_at >= vehicle_latest_state.last_packet_recorded_at
          THEN EXCLUDED.metadata
        ELSE vehicle_latest_state.metadata
      END
    RETURNING *
  `;

    const { rows } = await db.query(query, [
        vehicleId,
        deviceImei,
        recordedAt,
        packetType,
        latitude,
        longitude,
        speed,
        heading,
        fuelLevel,
        ignition,
        satellites,
        gsmSignal,
        mainPowerVoltage,
        mainBatteryStatus,
        engineStatus,
        liveHistoryStatus,
        lastAlertType,
        JSON.stringify(metadata || {})
    ]);

    return rows[0];
}

async function getByVehicleId(vehicleId) {
    const query = `
    SELECT *
    FROM vehicle_latest_state
    WHERE vehicle_id = $1
  `;
    const { rows } = await db.query(query, [vehicleId]);
    return rows[0] || null;
}

module.exports = {
    getByVehicleId,
    upsertState
};