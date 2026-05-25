const alertModel = require('../models/alertModel');
const vehicleModel = require('../models/vehicleModel');
const rawPacketModel = require('../models/rawPacketModel');
const vehicleLatestStateModel = require('../models/vehicleLatestStateModel');
const { buildAlertMetadata } = require('../utils/metadataHelper');
const { buildPacketHash } = require('../utils/packetHashHelper');

async function listAlerts(vehicleId) {
  return alertModel.listByVehicleId(vehicleId || null);
}

async function ingestAlert(payload) {
  const metadata = buildAlertMetadata(payload);
  const packetHash = buildPacketHash(payload, 'ALERT');

  const rawPacket = await rawPacketModel.registerPacket({
    deviceImei: payload.deviceImei,
    packetType: 'ALERT',
    protocolHeader: payload.protocolHeader,
    packetHash,
    rawPayload: payload.rawPayload,
    parsedPayload: payload,
    recordedAt: payload.recordedAt
  });

  if (!rawPacket.inserted) {
    return {
      duplicate: true,
      raw_packet_id: rawPacket.id,
      vehicle_id: rawPacket.vehicle_id || null,
      recorded_at: rawPacket.recorded_at,
      metadata
    };
  }

  try {
    const vehicle = await vehicleModel.getByImei(payload.deviceImei);
    if (!vehicle) {
      const error = new Error(`Vehicle with IMEI ${payload.deviceImei} not found`);
      error.statusCode = 404;
      await rawPacketModel.markFailed(rawPacket.id, error.message);
      throw error;
    }

    const alert = await alertModel.insertAlert({
      vehicleId: vehicle.id,
      alertType: payload.alertType,
      message: payload.message,
      severity: payload.severity,
      recordedAt: payload.recordedAt,
      metadata
    });

    await vehicleLatestStateModel.upsertState({
      vehicleId: vehicle.id,
      deviceImei: payload.deviceImei,
      recordedAt: payload.recordedAt,
      packetType: 'ALERT',
      latitude: payload.latitude,
      longitude: payload.longitude,
      lastAlertType: payload.alertType,
      metadata
    });

    await rawPacketModel.markProcessed(rawPacket.id, vehicle.id);
    return alert;
  } catch (error) {
    if (rawPacket?.id) {
      await rawPacketModel.markFailed(rawPacket.id, error.message);
    }
    throw error;
  }
}

module.exports = {
  listAlerts,
  ingestAlert
};