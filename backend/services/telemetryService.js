const gpsModel = require('../models/gpsModel');
const vehicleModel = require('../models/vehicleModel');
const rawPacketModel = require('../models/rawPacketModel');
const vehicleLatestStateModel = require('../models/vehicleLatestStateModel');
const { buildTelemetryMetadata } = require('../utils/metadataHelper');
const { buildPacketHash } = require('../utils/packetHashHelper');

async function latestTelemetry(vehicleId) {
  return gpsModel.getLatestByVehicleId(vehicleId);
}

async function historyByVehicle(vehicleId) {
  return gpsModel.getHistoryByVehicleId(vehicleId);
}

async function latestVehicleState(vehicleId) {
  return vehicleLatestStateModel.getByVehicleId(vehicleId);
}

async function ingestPoint(payload) {
  const metadata = buildTelemetryMetadata(payload);
  const packetHash = buildPacketHash(payload, 'GPS');

  const rawPacket = await rawPacketModel.registerPacket({
    deviceImei: payload.deviceImei,
    packetType: 'GPS',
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

    const point = await gpsModel.insertPoint({
      vehicleId: vehicle.id,
      latitude: payload.latitude,
      longitude: payload.longitude,
      speed: payload.speed,
      heading: payload.heading,
      recordedAt: payload.recordedAt,
      metadata
    });

    await vehicleLatestStateModel.upsertState({
      vehicleId: vehicle.id,
      deviceImei: payload.deviceImei,
      recordedAt: payload.recordedAt,
      packetType: 'GPS',
      latitude: payload.latitude,
      longitude: payload.longitude,
      speed: payload.speed,
      heading: payload.heading,
      ignition: payload.ignition,
      satellites: payload.satellites,
      gsmSignal: payload.gsmSignal,
      mainPowerVoltage: payload.mainPowerVoltage,
      mainBatteryStatus: payload.mainBatteryStatus,
      engineStatus: payload.engineStatus,
      liveHistoryStatus: payload.liveHistoryStatus,
      metadata
    });

    await rawPacketModel.markProcessed(rawPacket.id, vehicle.id);
    return point;
  } catch (error) {
    if (rawPacket?.id) {
      await rawPacketModel.markFailed(rawPacket.id, error.message);
    }
    throw error;
  }
}

module.exports = {
  latestTelemetry,
  historyByVehicle,
  latestVehicleState,
  ingestPoint
};