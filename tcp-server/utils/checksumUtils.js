function xorChecksum(input) {
    const buffer = Buffer.isBuffer(input) ? input : Buffer.from(String(input));
    return buffer.reduce((acc, byte) => acc ^ byte, 0);
}

function sum8Checksum(input) {
    const buffer = Buffer.isBuffer(input) ? input : Buffer.from(String(input));
    return buffer.reduce((acc, byte) => (acc + byte) & 0xff, 0);
}

module.exports = {
    xorChecksum,
    sum8Checksum
};