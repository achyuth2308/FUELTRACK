const telemetryService = require('../services/telemetryService');
const response = require('../utils/responseHelper');
const { emitTelemetryUpdate } = require('../sockets/liveTrackingSocket');

async function latest(req, res, next) {
  try {
    const data = await telemetryService.latestTelemetry(req.params.vehicleId);
    return response.success(res, data, 'Latest telemetry fetched');
  } catch (error) {
    return next(error);
  }
}

async function history(req, res, next) {
  try {
    const data = await telemetryService.historyByVehicle(req.params.vehicleId);
    return response.success(res, data, 'Telemetry history fetched');
  } catch (error) {
    return next(error);
  }
}

async function state(req, res, next) {
  try {
    const data = await telemetryService.latestVehicleState(req.params.vehicleId);
    return response.success(res, data, 'Latest vehicle state fetched');
  } catch (error) {
    return next(error);
  }
}

async function ingest(req, res, next) {
  try {
    const data = await telemetryService.ingestPoint(req.body);

    if (!data?.duplicate && data?.vehicle_id) {
      emitTelemetryUpdate(data.vehicle_id, data);
    }

    return response.success(
      res,
      data,
      data?.duplicate ? 'Duplicate telemetry ignored' : 'Telemetry ingested',
      201
    );
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  latest,
  history,
  state,
  ingest
};