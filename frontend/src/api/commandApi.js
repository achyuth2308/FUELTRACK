import axiosInstance from './axiosInstance';

export const commandApi = {
    presets() {
        return axiosInstance.get('/commands/presets');
    },
    listByVehicle(vehicleId) {
        return axiosInstance.get(`/commands/vehicle/${vehicleId}`);
    },
    queue(vehicleId, payload) {
        return axiosInstance.post(`/commands/vehicle/${vehicleId}`, payload);
    }
};