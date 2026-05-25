const http = require('http');
const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const fuelRoutes = require('./routes/fuelRoutes');
const alertRoutes = require('./routes/alertRoutes');
const telemetryRoutes = require('./routes/telemetryRoutes');
const commandRoutes = require('./routes/commandRoutes');
const { errorMiddleware, notFoundMiddleware } = require('./middleware/errorMiddleware');
const logger = require('./utils/logger');
const { initSocket } = require('./sockets/liveTrackingSocket');

const app = express();
const httpServer = http.createServer(app);

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ success: true, service: 'backend', status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/fuel', fuelRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/telemetry', telemetryRoutes);
app.use('/api/commands', commandRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

initSocket(httpServer);

httpServer.listen(env.apiPort, () => {
  logger.info(`Backend server started on port ${env.apiPort}`);
});