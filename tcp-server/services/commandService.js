const { get, post } = require('./apiClient');
const logger = require('../utils/logger');

function normalizeOutboundCommand(commandText = '') {
    const text = String(commandText || '');
    if (!text) {
        return '';
    }

    if (text.endsWith('\n') || text.endsWith('#')) {
        return text;
    }

    return `${text}\n`;
}

function writeToSocket(socket, message) {
    return new Promise((resolve, reject) => {
        socket.write(message, (error) => {
            if (error) {
                reject(error);
                return;
            }
            resolve();
        });
    });
}

async function fetchPendingCommand(deviceImei) {
    const response = await get(`/commands/internal/pending/${deviceImei}`);
    return response?.data || null;
}

async function markSent(commandId, responsePayload = {}) {
    return post(`/commands/internal/${commandId}/sent`, { responsePayload });
}

async function markAcknowledged(commandId, responsePayload = {}) {
    return post(`/commands/internal/${commandId}/ack`, { responsePayload });
}

async function markFailed(commandId, errorMessage, responsePayload = {}) {
    return post(`/commands/internal/${commandId}/failed`, {
        errorMessage,
        responsePayload
    });
}

async function dispatchPendingCommands(socket, deviceImei) {
    if (!deviceImei) return null;

    const pendingCommand = await fetchPendingCommand(deviceImei);
    if (!pendingCommand) {
        return null;
    }

    const outbound = normalizeOutboundCommand(pendingCommand.command_text);
    if (!outbound) {
        await markFailed(pendingCommand.id, 'Empty command_text cannot be dispatched');
        return null;
    }

    try {
        await writeToSocket(socket, outbound);
        await markSent(pendingCommand.id, {
            transport: 'tcp-socket',
            dispatchedAt: new Date().toISOString(),
            commandText: pendingCommand.command_text
        });

        logger.info('Command dispatched to device socket', {
            commandId: pendingCommand.id,
            commandType: pendingCommand.command_type,
            deviceImei
        });

        return pendingCommand;
    } catch (error) {
        await markFailed(pendingCommand.id, error.message, {
            transport: 'tcp-socket',
            commandText: pendingCommand.command_text
        });

        logger.error('Command dispatch failed', {
            commandId: pendingCommand.id,
            commandType: pendingCommand.command_type,
            deviceImei,
            error: error.message
        });

        throw error;
    }
}

module.exports = {
    dispatchPendingCommands,
    markAcknowledged
};