const fuelModel = require('../models/fuelModel');
const vehicleModel = require('../models/vehicleModel');
const rawPacketModel = require('../models/rawPacketModel');
const vehicleLatestStateModel = require('../models/vehicleLatestStateModel');
const { buildFuelMetadata } = require('../utils/metadataHelper');
const { buildPacketHash } = require('../utils/packetHashHelper');

async function listFuelEvents(vehicleId) {
  return fuelModel.listByVehicleId(vehicleId);
}

async function ingestFuelEvent(payload) {
  const metadata = buildFuelMetadata(payload);
  const packetHash = buildPacketHash(payload, 'FUEL');

  const rawPacket = await rawPacketModel.registerPacket({
    deviceImei: payload.deviceImei,
    packetType: 'FUEL',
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

    const event = await fuelModel.insertEvent({
      vehicleId: vehicle.id,
      fuelLevel: payload.fuelLevel,
      deltaLitres: payload.deltaLitres,
      eventType: payload.eventType,
      recordedAt: payload.recordedAt,
      metadata
    });

    await vehicleLatestStateModel.upsertState({
      vehicleId: vehicle.id,
      deviceImei: payload.deviceImei,
      recordedAt: payload.recordedAt,
      packetType: 'FUEL',
      latitude: payload.latitude,
      longitude: payload.longitude,
      fuelLevel: payload.fuelLevel,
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
    return event;
  } catch (error) {
    if (rawPacket?.id) {
      await rawPacketModel.markFailed(rawPacket.id, error.message);
    }
    throw error;
  }
}

module.exports = {
  listFuelEvents,
  ingestFuelEvent
};