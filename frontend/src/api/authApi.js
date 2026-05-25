import axiosInstance from './axiosInstance';

export const authApi = {
  login(payload) {
    return axiosInstance.post('/auth/login', payload);
  },
  register(payload) {
    return axiosInstance.post('/auth/register', payload);
  },
  me() {
    return axiosInstance.get('/auth/me');
  }
};
