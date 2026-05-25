const net = require('net');

const packet = '$11,867322035109198,050518,140111,1720.5111,N,07833.3308,E,IGNITION ON#';

const client = net.createConnection({ host: process.argv[2] || '127.0.0.1', port: Number(process.argv[3] || 5000) }, () => {
    client.write(packet);
});

client.on('data', (data) => {
    console.log('Server response:', data.toString().trim());
    client.end();
});