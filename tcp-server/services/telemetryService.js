const { post } = require('./apiClient');

function forwardTelemetry(payload) {
  return post('/telemetry/ingest', payload);
}

function forwardAlert(payload) {
  return post('/alerts/ingest', payload);
}

module.exports = {
  forwardTelemetry,
  forwardAlert
};