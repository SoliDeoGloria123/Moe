// 🔐 SERVICIO DE AUTENTICACIÓN
// Maneja todas las operaciones relacionadas con la autenticación de usuarios

import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiService, STORAGE_KEYS } from './api';
import { User, LoginCredentials, LoginResponse } from '../types';

// 🏷️ CONSTANTES DEL SERVICIO
const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  ME: '/auth/me',
  VERIFY_TOKEN: '/auth/verify',
  CHANGE_PASSWORD: '/auth/change-password',
} as const;

// 🛠️ CLASE DEL SERVICIO DE AUTENTICACIÓN
class AuthService {
  
  // 🔑 INICIAR SESIÓN
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      console.log('🔑 Intentando iniciar sesión...');
      
      const response = await apiService.post<{
        user: User;
        token: string;
        expiresIn: string;
      }>(AUTH_ENDPOINTS.LOGIN, credentials, false);

      if (response.success && response.data) {
        // Guardar datos de autenticación
        await this.saveAuthData(response.data.token, response.data.user);
        
        console.log('✅ Login exitoso para:', response.data.user.username);
        
        return {
          success: true,
          message: 'Bienvenido',
          data: response.data,
        };
      } else {
        return {
          success: false,
          message: response.message || 'Error en el login',
        };
      }
    } catch (error) {
      console.error('❌ Error en login:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Error de conexión',
      };
    }
  }

  // 🚪 CERRAR SESIÓN
  async logout(): Promise<void> {
    try {
      console.log('🚪 Cerrando sesión...');
      
      // Intentar notificar al servidor (opcional, no fallar si hay error)
      try {
        await apiService.post(AUTH_ENDPOINTS.LOGOUT);
      } catch (logoutError) {
        console.warn('⚠️ Error al notificar logout al servidor:', logoutError);
      }

      // Limpiar datos locales
      await this.clearAuthData();
      
      console.log('✅ Sesión cerrada correctamente');
    } catch (error) {
      console.error('❌ Error al cerrar sesión:', error);
      // Aun así limpiar datos locales
      await this.clearAuthData();
    }
  }

  // 👤 OBTENER USUARIO ACTUAL
  async getCurrentUser(): Promise<User> {
    try {
      const response = await apiService.get<User>(AUTH_ENDPOINTS.ME);
      
      if (response.success && response.data) {
        // Actualizar datos guardados localmente
        await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.data));
        return response.data;
      } else {
        throw new Error('No se pudo obtener los datos del usuario');
      }
    } catch (error) {
      console.error('❌ Error al obtener usuario actual:', error);
      throw error;
    }
  }

  // ✅ VERIFICAR SI ESTÁ AUTENTICADO
  async isAuthenticated(): Promise<boolean> {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
      const user = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      
      return !!(token && user);
    } catch (error) {
      console.error('❌ Error verificando autenticación:', error);
      return false;
    }
  }

  // 🎫 VERIFICAR TOKEN
  async veryfyToken(): Promise<boolean> {
    try {
      const response = await apiService.get(AUTH_ENDPOINTS.VERIFY_TOKEN);
      return response.success;
    } catch (error) {
      console.error('❌ Token inválido:', error);
      return false;
    }
  }

  // 🔄 CAMBIAR CONTRASEÑA
  async changePassword(currentPassword: string, newPassword: string): Promise<boolean> {
    try {
      const response = await apiService.put(AUTH_ENDPOINTS.CHANGE_PASSWORD, {
        currentPassword,
        newPassword,
      });

      if (response.success) {
        console.log('✅ Contraseña cambiada exitosamente');
        return true;
      } else {
        throw new Error(response.message || 'Error al cambiar contraseña');
      }
    } catch (error) {
      console.error('❌ Error al cambiar contraseña:', error);
      throw error;
    }
  }

  // 💾 GUARDAR DATOS DE AUTENTICACIÓN
  private async saveAuthData(token: string, user: User): Promise<void> {
    try {
      await AsyncStorage.multiSet([
        [STORAGE_KEYS.TOKEN, token],
        [STORAGE_KEYS.USER, JSON.stringify(user)],
      ]);
    } catch (error) {
      console.error('❌ Error guardando datos de autenticación:', error);
      throw new Error('No se pudieron guardar los datos de sesión');
    }
  }

  // 🗑️ LIMPIAR DATOS DE AUTENTICACIÓN
  async clearAuthData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.TOKEN,
        STORAGE_KEYS.USER,
        STORAGE_KEYS.REFRESH_TOKEN,
      ]);
    } catch (error) {
      console.error('❌ Error limpiando datos de autenticación:', error);
    }
  }

  // 👤 OBTENER USUARIO GUARDADO LOCALMENTE
  async getStoredUser(): Promise<User | null> {
    try {
      const userString = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      return userString ? JSON.parse(userString) : null;
    } catch (error) {
      console.error('❌ Error obteniendo usuario guardado:', error);
      return null;
    }
  }

  // 🎫 OBTENER TOKEN GUARDADO
  async getStoredToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
    } catch (error) {
      console.error('❌ Error obteniendo token guardado:', error);
      return null;
    }
  }

  // 🔄 REFRESCAR DATOS DEL USUARIO
  async refreshUserData(): Promise<User | null> {
    try {
      if (await this.isAuthenticated()) {
        return await this.getCurrentUser();
      }
      return null;
    } catch (error) {
      console.error('❌ Error refrescando datos del usuario:', error);
      return null;
    }
  }

  // 🧪 VERIFICAR ESTADO COMPLETO DE AUTENTICACIÓN
  async checkAuthStatus(): Promise<{
    isAuthenticated: boolean;
    user: User | null;
    tokenValid: boolean;
  }> {
    try {
      const isAuth = await this.isAuthenticated();
      
      if (!isAuth) {
        return {
          isAuthenticated: false,
          user: null,
          tokenValid: false,
        };
      }

      const tokenValid = await this.veryfyToken();
      
      if (!tokenValid) {
        await this.clearAuthData();
        return {
          isAuthenticated: false,
          user: null,
          tokenValid: false,
        };
      }

      const user = await this.getCurrentUser();
      
      return {
        isAuthenticated: true,
        user,
        tokenValid: true,
      };
    } catch (error) {
      console.error('❌ Error verificando estado de autenticación:', error);
      await this.clearAuthData();
      return {
        isAuthenticated: false,
        user: null,
        tokenValid: false,
      };
    }
  }

  // 🎭 VERIFICAR PERMISOS
  hasPermission(user: User | null, requiredRole: 'admin' | 'coordinador'): boolean {
    if (!user) return false;
    
    if (requiredRole === 'admin') {
      return user.role === 'admin';
    }
    
    return user.role === 'admin' || user.role === 'coordinador';
  }

  // 🔧 OBTENER CONFIGURACIÓN DEL SERVICIO
  getConfig() {
    return {
      endpoints: AUTH_ENDPOINTS,
      storageKeys: STORAGE_KEYS,
    };
  }
}

// 🏭 INSTANCIA SINGLETON DEL SERVICIO
export const authService = new AuthService();

// 🎯 EXPORTACIONES
export { AUTH_ENDPOINTS };
export default authService;
