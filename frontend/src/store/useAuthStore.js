import { create } from 'zustand';
import { authService } from '../config/api';

const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  accessToken: localStorage.getItem('accessToken') || null,
  refreshToken: localStorage.getItem('refreshToken') || null,
  isAuthenticated: !!localStorage.getItem('accessToken'),
  loading: false,
  error: null,

  // Login
  login: async (credentials) => {
    set({ loading: true, error: null });
    try {
      const response = await authService.login(credentials);
      const { user, tokens } = response.data.data;

      // Guardar en localStorage
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('accessToken', tokens.accessToken);
      localStorage.setItem('refreshToken', tokens.refreshToken);

      set({
        user,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        isAuthenticated: true,
        loading: false,
      });

      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error al iniciar sesión';
      set({ error: errorMessage, loading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Logout
  logout: async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      // Limpiar storage
      localStorage.removeItem('user');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');

      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
      });
    }
  },

  // Obtener info del usuario
  fetchUser: async () => {
    try {
      const response = await authService.me();
      const user = response.data.data;

      localStorage.setItem('user', JSON.stringify(user));
      set({ user });

      return user;
    } catch (error) {
      console.error('Error al obtener usuario:', error);
      get().logout();
      throw error;
    }
  },

  // Verificar si el usuario tiene un permiso
  hasPermission: (permission) => {
    const { user } = get();
    if (!user) return false;
    if (user.roles?.includes('SUPER_ADMIN')) return true;
    return user.permissions?.includes(permission) || false;
  },

  // Verificar si el usuario tiene un rol
  hasRole: (role) => {
    const { user } = get();
    if (!user) return false;
    return user.roles?.includes(role) || false;
  },

  // Verificar si el usuario tiene alguno de los roles
  hasAnyRole: (roles) => {
    const { user } = get();
    if (!user) return false;
    return roles.some(role => user.roles?.includes(role));
  },
}));

export default useAuthStore;
