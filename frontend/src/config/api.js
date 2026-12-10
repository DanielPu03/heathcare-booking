import axios from 'axios';
import { store } from '../store';
import { logout, setSessionExpired } from '../features/auth/authSlice';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request interceptor - Thêm token vào header và xử lý FormData
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Xử lý lỗi và refresh token
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Xử lý 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (!store.getState().auth.isAuthenticated) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }).catch((err) => {
          return Promise.reject(err);
        });
      }

      isRefreshing = true;

      try {
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/refresh-token`,
          {},
          { withCredentials: true }
        );

        const { accessToken } = response.data.data || response.data;
        localStorage.setItem('accessToken', accessToken);

        // Process queued requests
        processQueue(null, accessToken);

        // Retry request với token mới
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {


        processQueue(refreshError, null);
        if (store.getState().auth.isAuthenticated) {
          console.error('Phiên đăng nhập đã hết hạn');
          store.dispatch(logout());
          // store.dispatch(setSessionExpired(true)); // Tắt popup hết phiên
        }
      } finally {
        isRefreshing = false;
      }
    }

    if (error.response) {
      switch (error.response.status) {
        case 400:
          error.message = error.response.data.message || 'Dữ liệu không hợp lệ';
          break;
        case 403:
          error.message = 'Bạn không có quyền thực hiện hành động này';
          break;
        case 404:
          error.message = 'Không tìm thấy tài nguyên';
          break;
        case 500:
          error.message = 'Lỗi server, vui lòng thử lại sau';
          break;
        default:
          error.message = error.response.data.message || 'Có lỗi xảy ra';
      }
    } else if (error.request) {
      // Request được gửi nhưng không nhận được response
      error.message = 'Không thể kết nối đến server';
    } else {
      // Lỗi khi thiết lập request
      error.message = error.message || 'Có lỗi xảy ra';
    }

    return Promise.reject(error);
  }
);

export default api;
