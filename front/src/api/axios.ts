import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:4003/api/v1', // Backend URL
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    // Backend API access_token deb qaytaradi, oldin yozilganlarni o'chiramiz
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // `/auth/refresh` endpointiga murojaat qilsak va u yerdan xatolik qaytsa, rekursiyaga tushmaslik uchun
    if (originalRequest?.url?.includes('/auth/refresh')) {
       localStorage.removeItem('access_token');
       localStorage.removeItem('refresh_token');
       localStorage.removeItem('user');
       window.location.href = '/login';
       return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        try {
          const token = await new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          });
          originalRequest.headers['Authorization'] = 'Bearer ' + token;
          return api(originalRequest);
        } catch (err) {
          return Promise.reject(err);
        }
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const response = await axios.post('http://localhost:4003/api/v1/auth/refresh', {}, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('refresh_token') || localStorage.getItem('access_token')}`
          }
        });

        const newTokens = response.data;
        localStorage.setItem('access_token', newTokens.access_token);
        localStorage.setItem('refresh_token', newTokens.refresh_token);

        api.defaults.headers.common['Authorization'] = 'Bearer ' + newTokens.access_token;
        originalRequest.headers['Authorization'] = 'Bearer ' + newTokens.access_token;
        
        processQueue(null, newTokens.access_token);
        
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    // Remove aggressive 403 auto-logout.
    // 403 is often thrown by RolesGuard for insufficient permissions.
    // Auto-logging out on 403 causes users to be randomly kicked out if they click a restricted button.

    return Promise.reject(error);
  }
);

export default api;
