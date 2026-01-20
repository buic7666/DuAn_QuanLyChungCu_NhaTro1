import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      window.location.href = '/login';
      toast.error('Phiên đăng nhập hết hạn!');
    } else if (error.response?.status === 403) {
      toast.error('Bạn không có quyền truy cập!');
    } else if (error.response?.status >= 500) {
      toast.error('Lỗi server! Vui lòng thử lại sau.');
    } else {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra!');
    }
    return Promise.reject(error);
  }
);

export default api;
