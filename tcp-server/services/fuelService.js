const { post } = require('./apiClient');

function forwardFuelEvent(payload) {
  return post('/fuel/ingest', payload);
}

module.exports = {
  forwardFuelEvent
};