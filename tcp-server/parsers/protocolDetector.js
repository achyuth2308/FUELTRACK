const { PROTOCOL_FORMATS } = require('../constants/protocolConstants');
const { isHexString } = require('../utils/hexUtils');

function detectProtocol(raw = '') {
    const input = String(raw || '').trim();

    if (!input) {
        return PROTOCOL_FORMATS.UNKNOWN;
    }

    if (input.startsWith('$10,') || input.startsWith('$11,')) {
        return PROTOCOL_FORMATS.BST_ASCII;
    }

    if (input.startsWith('{') || input.startsWith('[')) {
        return PROTOCOL_FORMATS.JSON;
    }

    if (isHexString(input)) {
        return PROTOCOL_FORMATS.HEX;
    }

    if (input.includes('|')) {
        return PROTOCOL_FORMATS.PIPE;
    }

    if (input.includes('=') && input.includes(';')) {
        return PROTOCOL_FORMATS.KV;
    }

    return PROTOCOL_FORMATS.UNKNOWN;
}

module.exports = {
    detectProtocol
};