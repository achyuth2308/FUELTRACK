const commandService = require('../services/commandService');
const response = require('../utils/responseHelper');

async function presets(req, res, next) {
    try {
        const data = commandService.listCommandPresets();
        return response.success(res, data, 'Command presets fetched');
    } catch (error) {
        return next(error);
    }
}

async function listByVehicle(req, res, next) {
    try {
        const data = await commandService.listVehicleCommands(req.params.vehicleId);
        return response.success(res, data, 'Vehicle commands fetched');
    } catch (error) {
        return next(error);
    }
}

async function queue(req, res, next) {
    try {
        const data = await commandService.queueCommand({
            vehicleId: req.params.vehicleId,
            commandType: req.body.commandType,
            commandText: req.body.commandText,
            commandPayload: req.body.commandPayload,
            requestedBy: req.user.sub
        });

        return response.success(
            res,
            {
                ...data,
                note: 'Command queued successfully. TCP server will dispatch queued commands to connected devices when packets arrive or heartbeat is received.'
            },
            'Command queued',
            201
        );
    } catch (error) {
        return next(error);
    }
}

async function internalPending(req, res, next) {
    try {
        const data = await commandService.getNextPendingCommand(req.params.deviceImei);
        return response.success(res, data, data ? 'Pending command fetched' : 'No pending command');
    } catch (error) {
        return next(error);
    }
}

async function markSent(req, res, next) {
    try {
        const data = await commandService.markCommandSent(req.params.id, req.body.responsePayload || {});
        return response.success(res, data, 'Command marked as sent');
    } catch (error) {
        return next(error);
    }
}

async function markAcknowledged(req, res, next) {
    try {
        const data = await commandService.markCommandAcknowledged(req.params.id, req.body.responsePayload || {});
        return response.success(res, data, 'Command marked as acknowledged');
    } catch (error) {
        return next(error);
    }
}

async function markFailed(req, res, next) {
    try {
        const data = await commandService.markCommandFailed(
            req.params.id,
            req.body.errorMessage || 'Unknown command delivery failure',
            req.body.responsePayload || {}
        );
        return response.success(res, data, 'Command marked as failed');
    } catch (error) {
        return next(error);
    }
}

module.exports = {
    presets,
    listByVehicle,
    queue,
    internalPending,
    markSent,
    markAcknowledged,
    markFailed
};