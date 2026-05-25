function isHexString(value = '') {
    const normalized = value.replace(/\s+/g, '');
    return normalized.length > 0 && normalized.length % 2 === 0 && /^[0-9a-fA-F]+$/.test(normalized);
}

function hexToBuffer(value = '') {
    return Buffer.from(value.replace(/\s+/g, ''), 'hex');
}

function bufferToPrintable(buffer) {
    return buffer.toString('utf8').replace(/[\u0000-\u001F]+/g, '').trim();
}

module.exports = {
    isHexString,
    hexToBuffer,
    bufferToPrintable
};