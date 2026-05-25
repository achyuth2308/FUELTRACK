const db = require('../config/db');

async function createCommand({
    vehicleId,
    deviceImei,
    commandType,
    commandText = null,
    commandPayload = {},
    requestedBy = null
}) {
    const query = `
    INSERT INTO device_commands (
      vehicle_id,
      device_imei,
      command_type,
      command_text,
      command_payload,
      requested_by
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
  `;

    const { rows } = await db.query(query, [
        vehicleId,
        deviceImei,
        commandType,
        commandText,
        JSON.stringify(commandPayload || {}),
        requestedBy
    ]);

    return rows[0];
}

async function listByVehicleId(vehicleId, limit = 50) {
    const query = `
    SELECT *
    FROM device_commands
    WHERE vehicle_id = $1
    ORDER BY requested_at DESC
    LIMIT $2
  `;
    const { rows } = await db.query(query, [vehicleId, limit]);
    return rows;
}

async function getNextQueuedByImei(deviceImei) {
    const query = `
    SELECT *
    FROM device_commands
    WHERE device_imei = $1
      AND status = 'queued'
    ORDER BY requested_at ASC
    LIMIT 1
  `;
    const { rows } = await db.query(query, [deviceImei]);
    return rows[0] || null;
}

async function updateStatus(id, { status, sentAt = null, acknowledgedAt = null, responsePayload = {}, errorMessage = null }) {
    const query = `
    UPDATE device_commands
    SET status = COALESCE($2, status),
        sent_at = COALESCE($3, sent_at),
        acknowledged_at = COALESCE($4, acknowledged_at),
        response_payload = CASE
          WHEN $5::text = '{}' THEN response_payload
          ELSE $5::jsonb
        END,
        error_message = COALESCE($6, error_message)
    WHERE id = $1
    RETURNING *
  `;

    const { rows } = await db.query(query, [
        id,
        status,
        sentAt,
        acknowledgedAt,
        JSON.stringify(responsePayload || {}),
        errorMessage
    ]);

    return rows[0] || null;
}

module.exports = {
    createCommand,
    listByVehicleId,
    getNextQueuedByImei,
    updateStatus
};