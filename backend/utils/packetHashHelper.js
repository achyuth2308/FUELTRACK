const crypto = require('crypto');

function buildPacketHash(payload = {}, packetType = 'UNKNOWN') {
    const canonical = {
        deviceImei: payload.deviceImei || null,
        packetType: packetType || payload.type || null,
        recordedAt: payload.recordedAt || null,
        latitude: payload.latitude ?? null,
        longitude: payload.longitude ?? null,
        fuelLevel: payload.fuelLevel ?? null,
        alertType: payload.alertType ?? null,
        protocolHeader: payload.protocolHeader || null,
        rawPayload: payload.rawPayload || null
    };

    return crypto.createHash('sha256').update(JSON.stringify(canonical)).digest('hex');
}

module.exports = {
    buildPacketHash
};