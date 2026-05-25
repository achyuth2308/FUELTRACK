const net = require('net');

const packet = '$10,867322035109198,A,050518,142956,1720.5075,N,07833.4035,E,12,162,056,10,19,1,1,0,0,1,01.5820,113.10,14.55,L#';

const client = net.createConnection({ host: process.argv[2] || '127.0.0.1', port: Number(process.argv[3] || 5000) }, () => {
  client.write(packet);
});

client.on('data', (data) => {
  console.log('Server response:', data.toString().trim());
  client.end();
});