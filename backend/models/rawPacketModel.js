const db = require('../config/db');

async function registerPacket({ vehicleId = null, deviceImei, packetType, protocolHeader = null, packetHash, rawPayload = null, parsedPayload = {}, recordedAt = null }) {
    const query = `
    INSERT INTO raw_packets (
      vehicle_id,
      device_imei,
      packet_type,
      protocol_header,
      packet_hash,
      raw_payload,
      parsed_payload,
      processing_status,
      recorded_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, 'received', $8)
    ON CONFLICT (packet_hash)
    DO UPDATE SET
      duplicate_count = raw_packets.duplicate_count + 1,
      last_duplicate_at = NOW()
    RETURNING *, (duplicate_count = 0 AND last_duplicate_at IS NULL) AS inserted
  `;

    const { rows } = await db.query(query, [
        vehicleId,
        deviceImei,
        packetType,
        protocolHeader,
        packetHash,
        rawPayload,
        JSON.stringify(parsedPayload || {}),
        recordedAt
    ]);

    return rows[0];
}

async function markProcessed(id, vehicleId = null) {
    const query = `
    UPDATE raw_packets
    SET processing_status = 'processed',
        vehicle_id = COALESCE($2, vehicle_id),
        error_message = NULL
    WHERE id = $1
    RETURNING *
  `;
    const { rows } = await db.query(query, [id, vehicleId]);
    return rows[0] || null;
}

async function markFailed(id, errorMessage, vehicleId = null) {
    const query = `
    UPDATE raw_packets
    SET processing_status = 'failed',
        vehicle_id = COALESCE($3, vehicle_id),
        error_message = $2
    WHERE id = $1
    RETURNING *
  `;
    const { rows } = await db.query(query, [id, errorMessage, vehicleId]);
    return rows[0] || null;
}

module.exports = {
    registerPacket,
    markProcessed,
    markFailed
};