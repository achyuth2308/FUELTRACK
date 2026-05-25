import axiosInstance from './axiosInstance';

export const vehicleApi = {
  list() {
    return axiosInstance.get('/vehicles');
  },
  getById(id) {
    return axiosInstance.get(`/vehicles/${id}`);
  },
  create(payload) {
    return axiosInstance.post('/vehicles', payload);
  }
};
