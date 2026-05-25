const net = require('net');

const payload = '123456789012345|GPS|latitude=12.9716;longitude=77.5946;speed=48;heading=180;recordedAt=2026-05-23T10:30:00.000Z';

const client = net.createConnection({ host: process.argv[2] || '127.0.0.1', port: Number(process.argv[3] || 5000) }, () => {
    client.write(`${payload}\n`);
});

client.on('data', (data) => {
    console.log('Server response:', data.toString().trim());
    client.end();
});
