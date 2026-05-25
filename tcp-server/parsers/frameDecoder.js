const { hexToBuffer, bufferToPrintable } = require('../utils/hexUtils');
const { xorChecksum, sum8Checksum } = require('../utils/checksumUtils');

function stripControlChars(input = '') {
    return String(input)
        .replace(/^[\u0000\u0002\u0003\u0004\u001a]+/, '')
        .replace(/[\u0000\u0002\u0003\u0004\u001a]+$/g, '')
        .trim();
}

function splitChecksumSuffix(input = '') {
    const checksumMatch = input.match(/^(.*?)(?:\*(?<checksum>[0-9A-Fa-f]{2})|\|CHK=(?<pipe>[0-9A-Fa-f]{2}))$/);
    if (!checksumMatch) {
        return { payload: input, checksumHex: null };
    }

    return {
        payload: checksumMatch[1],
        checksumHex: (checksumMatch.groups.checksum || checksumMatch.groups.pipe || '').toUpperCase()
    };
}

function decodeFrame(raw = '', protocolFormat) {
    const original = String(raw || '').trim();
    let printable = original;

    if (protocolFormat === 'HEX') {
        printable = bufferToPrintable(hexToBuffer(original));
    }

    printable = stripControlChars(printable);
    const { payload, checksumHex } = splitChecksumSuffix(printable);

    const computedXor = xorChecksum(payload).toString(16).padStart(2, '0').toUpperCase();
    const computedSum8 = sum8Checksum(payload).toString(16).padStart(2, '0').toUpperCase();

    return {
        original,
        payload,
        checksumHex,
        checksumValid: checksumHex ? checksumHex === computedXor || checksumHex === computedSum8 : true,
        checksumMode: checksumHex ? (checksumHex === computedXor ? 'XOR' : checksumHex === computedSum8 ? 'SUM8' : 'INVALID') : 'NONE',
        computedXor,
        computedSum8
    };
}

module.exports = {
    decodeFrame
};