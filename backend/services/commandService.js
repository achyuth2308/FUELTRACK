const deviceCommandModel = require('../models/deviceCommandModel');
const vehicleModel = require('../models/vehicleModel');

const COMMAND_PRESETS = {
    REQUEST_LOCATION: {
        label: 'Request current location',
        defaultText: 'REQUEST_LOCATION'
    },
    REQUEST_STATUS: {
        label: 'Request live device status',
        defaultText: 'REQUEST_STATUS'
    },
    ENGINE_IMMOBILIZE: {
        label: 'Queue engine immobilize command',
        defaultText: 'ENGINE_IMMOBILIZE'
    },
    ENGINE_RESTORE: {
        label: 'Queue engine restore command',
        defaultText: 'ENGINE_RESTORE'
    },
    CUSTOM_OTA: {
        label: 'Custom OTA command',
        defaultText: null
    }
};

function listCommandPresets() {
    return Object.entries(COMMAND_PRESETS).map(([code, preset]) => ({
        code,
        ...preset
    }));
}

async function listVehicleCommands(vehicleId) {
    return deviceCommandModel.listByVehicleId(vehicleId);
}

async function queueCommand({ vehicleId, commandType, commandText, commandPayload, requestedBy }) {
    const vehicle = await vehicleModel.getById(vehicleId);
    if (!vehicle) {
        const error = new Error('Vehicle not found');
        error.statusCode = 404;
        throw error;
    }

    const preset = COMMAND_PRESETS[commandType];
    if (!preset) {
        const error = new Error('Unsupported command type');
        error.statusCode = 400;
        throw error;
    }

    const finalCommandText = commandType === 'CUSTOM_OTA'
        ? (commandText || '').trim()
        : preset.defaultText;

    if (!finalCommandText) {
        const error = new Error('commandText is required for CUSTOM_OTA');
        error.statusCode = 400;
        throw error;
    }

    return deviceCommandModel.createCommand({
        vehicleId: vehicle.id,
        deviceImei: vehicle.device_imei,
        commandType,
        commandText: finalCommandText,
        commandPayload: commandPayload || {},
        requestedBy
    });
}

async function getNextPendingCommand(deviceImei) {
    return deviceCommandModel.getNextQueuedByImei(deviceImei);
}

async function markCommandSent(id, responsePayload = {}) {
    return deviceCommandModel.updateStatus(id, {
        status: 'sent',
        sentAt: new Date(),
        responsePayload
    });
}

async function markCommandAcknowledged(id, responsePayload = {}) {
    return deviceCommandModel.updateStatus(id, {
        status: 'acknowledged',
        acknowledgedAt: new Date(),
        responsePayload
    });
}

async function markCommandFailed(id, errorMessage, responsePayload = {}) {
    return deviceCommandModel.updateStatus(id, {
        status: 'failed',
        errorMessage,
        responsePayload
    });
}

module.exports = {
    listCommandPresets,
    listVehicleCommands,
    queueCommand,
    getNextPendingCommand,
    markCommandSent,
    markCommandAcknowledged,
    markCommandFailed
};