import axios from 'axios';

const api = axios.create({ baseURL: '/api', timeout: 12000 });

api.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(new Error(error.response?.data?.error || error.message || 'Unable to reach Travelmate.')),
);

export default api;
