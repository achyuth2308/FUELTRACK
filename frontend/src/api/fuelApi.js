import axiosInstance from './axiosInstance';

export const fuelApi = {
  byVehicle(vehicleId) {
    return axiosInstance.get(`/fuel/${vehicleId}`);
  }
};
