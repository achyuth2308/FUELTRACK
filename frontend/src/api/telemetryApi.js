import axiosInstance from './axiosInstance';

export const telemetryApi = {
  latest(vehicleId) {
    return axiosInstance.get(`/telemetry/latest/${vehicleId}`);
  },
  history(vehicleId) {
    return axiosInstance.get(`/telemetry/history/${vehicleId}`);
  },
  state(vehicleId) {
    return axiosInstance.get(`/telemetry/state/${vehicleId}`);
  },
  alerts(vehicleId) {
    return axiosInstance.get(`/alerts${vehicleId ? `?vehicleId=${vehicleId}` : ''}`);
  }
};