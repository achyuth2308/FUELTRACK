const deviceService = require('../services/deviceService');

async function handle(socket, packet) {
    deviceService.registerDevice(socket, packet);
    return {
        ok: true,
        type: packet.type,
        deviceImei: packet.deviceImei
    };
}

module.exports = {
    handle
};