import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Crear instancia de axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token en cada request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores y refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Si el error es 401 y no es el endpoint de login
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url.includes('/auth/login')) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');

        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        // Intentar renovar el token
        const { data } = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken,
        });

        const { accessToken } = data.data;
        localStorage.setItem('accessToken', accessToken);

        // Reintentar la petición original con el nuevo token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Si falla el refresh, limpiar storage y redirigir al login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// Servicios de API
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  refresh: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
};

export const empadronamientoService = {
  getAll: (params) => api.get('/empadronamiento', { params }),
  getById: (id) => api.get(`/empadronamiento/${id}`),
  create: (data) => api.post('/empadronamiento', data),
  updateEstado: (id, data) => api.put(`/empadronamiento/${id}/estado`, data),
  asignarAuditor: (id, data) => api.put(`/empadronamiento/${id}/asignar-auditor`, data),
  aprobar: (id) => api.put(`/empadronamiento/${id}/aprobar`),
  rechazar: (id, data) => api.put(`/empadronamiento/${id}/rechazar`, data),
  observar: (id, data) => api.put(`/empadronamiento/${id}/observar`, data),
  getEstadisticas: (params) => api.get('/empadronamiento/estadisticas', { params }),
};
