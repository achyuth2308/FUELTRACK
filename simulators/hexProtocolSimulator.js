const net = require('net');

const asciiPayload = '123456789012345|HEARTBEAT|battery=12.2;signal=4';
const hexPayload = Buffer.from(asciiPayload, 'utf8').toString('hex');

const client = net.createConnection({ host: process.argv[2] || '127.0.0.1', port: Number(process.argv[3] || 5000) }, () => {
    client.write(`${hexPayload}\n`);
});

client.on('data', (data) => {
    console.log('Server response:', data.toString().trim());
    client.end();
});