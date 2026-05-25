const net = require('net');

const packet = '$10,867322035109198,A,050518,142656,1720.5075,N,07833.4035,E,7,156,056,10,19,1,1,0,0,0,01.5820,117.52,14.61,L#';

const client = net.createConnection({ host: process.argv[2] || '127.0.0.1', port: Number(process.argv[3] || 5000) }, () => {
  client.write(packet);
});

client.on('data', (data) => {
  console.log('Server response:', data.toString().trim());
  client.end();
});