// 🌐 SERVICIO DE API PRINCIPAL
// Este servicio maneja todas las comunicaciones HTTP con el backend

import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiResponse, AppError } from '../types';

// 🔧 CONFIGURACIÓN DE LA API
const API_CONFIG = {
  BASE_URL: 'http://localhost:5000/api', // Cambia por tu URL del backend
  TIMEOUT: 10000, // 10 segundos
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 segundo
};

// 🏷️ CONSTANTES PARA ALMACENAMIENTO LOCAL
const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'user_data',
  REFRESH_TOKEN: 'refresh_token',
} as const;

// 🛠️ CLASE PRINCIPAL DEL SERVICIO API
class ApiService {
  private baseURL: string;
  private timeout: number;

  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
    this.timeout = API_CONFIG.TIMEOUT;
  }

  // 🔑 OBTENER TOKEN DE AUTENTICACIÓN
  private async getAuthToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
    } catch (error) {
      console.error('Error al obtener token:', error);
      return null;
    }
  }

  // 📝 CREAR HEADERS PARA LAS PETICIONES
  private async createHeaders(includeAuth: boolean = true): Promise<Record<string, string>> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (includeAuth) {
      const token = await this.getAuthToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  // 🌐 MÉTODO GENÉRICO PARA PETICIONES HTTP
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {},
    includeAuth: boolean = true,
    retryCount: number = 0
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${this.baseURL}${endpoint}`;
      const headers = await this.createHeaders(includeAuth);

      // Configurar timeout usando AbortController
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const config: RequestInit = {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
        signal: controller.signal,
      };

      console.log(`🚀 API Request: ${options.method || 'GET'} ${url}`);
      
      const response = await fetch(url, config);
      clearTimeout(timeoutId);

      const responseData = await response.json();

      console.log(`📡 API Response: ${response.status}`, responseData);

      if (!response.ok) {
        // Manejar errores HTTP específicos
        if (response.status === 401) {
          // Token expirado o inválido
          await this.clearAuthData();
          throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
        }

        if (response.status === 403) {
          throw new Error('No tienes permisos para realizar esta acción.');
        }

        if (response.status >= 500) {
          throw new Error('Error interno del servidor. Intenta nuevamente.');
        }

        throw new Error(responseData.message || `Error ${response.status}`);
      }

      return responseData;

    } catch (error) {
      console.error(`❌ API Error: ${endpoint}`, error);

      // Manejar errores de red y reintentos
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('La petición tardó demasiado tiempo. Verifica tu conexión.');
        }

        if (error.message.includes('Network request failed') || error.message.includes('fetch')) {
          if (retryCount < API_CONFIG.RETRY_ATTEMPTS) {
            console.log(`🔄 Reintentando petición (${retryCount + 1}/${API_CONFIG.RETRY_ATTEMPTS})`);
            await this.delay(API_CONFIG.RETRY_DELAY);
            return this.makeRequest(endpoint, options, includeAuth, retryCount + 1);
          }
          throw new Error('Error de conexión. Verifica tu internet e intenta nuevamente.');
        }

        throw error;
      }

      throw new Error('Error inesperado al comunicarse con el servidor.');
    }
  }

  // ⏱️ FUNCIÓN DE DELAY PARA REINTENTOS
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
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
      console.error('Error al limpiar datos de autenticación:', error);
    }
  }

  // 📖 MÉTODOS HTTP PÚBLICOS

  // GET - Obtener datos
  async get<T>(endpoint: string, includeAuth: boolean = true): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, { method: 'GET' }, includeAuth);
  }

  // POST - Crear datos
  async post<T>(
    endpoint: string, 
    data?: any, 
    includeAuth: boolean = true
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(
      endpoint,
      {
        method: 'POST',
        body: data ? JSON.stringify(data) : undefined,
      },
      includeAuth
    );
  }

  // PUT - Actualizar datos
  async put<T>(
    endpoint: string, 
    data?: any, 
    includeAuth: boolean = true
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(
      endpoint,
      {
        method: 'PUT',
        body: data ? JSON.stringify(data) : undefined,
      },
      includeAuth
    );
  }

  // PATCH - Actualización parcial
  async patch<T>(
    endpoint: string, 
    data?: any, 
    includeAuth: boolean = true
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(
      endpoint,
      {
        method: 'PATCH',
        body: data ? JSON.stringify(data) : undefined,
      },
      includeAuth
    );
  }

  // DELETE - Eliminar datos
  async delete<T>(endpoint: string, includeAuth: boolean = true): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, { method: 'DELETE' }, includeAuth);
  }

  // 🔄 MÉTODOS ESPECÍFICOS DE LA APLICACIÓN

  // Subir archivos/imágenes
  async uploadFile<T>(
    endpoint: string,
    file: File | FormData,
    includeAuth: boolean = true
  ): Promise<ApiResponse<T>> {
    try {
      const headers = await this.createHeaders(includeAuth);
      // Remover Content-Type para permitir que el navegador establezca boundary para FormData
      delete headers['Content-Type'];

      return this.makeRequest<T>(
        endpoint,
        {
          method: 'POST',
          body: file instanceof FormData ? file : file,
          headers,
        },
        includeAuth
      );
    } catch (error) {
      console.error('Error al subir archivo:', error);
      throw error;
    }
  }

  // Obtener configuración de la API
  getConfig() {
    return {
      baseURL: this.baseURL,
      timeout: this.timeout,
    };
  }

  // Cambiar URL base (útil para desarrollo/producción)
  setBaseURL(url: string) {
    this.baseURL = url;
  }

  // 🔧 MÉTODOS DE UTILIDAD

  // Verificar si hay conexión de red
  async checkConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseURL}/health`, {
        method: 'HEAD',
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  // Obtener información de la API
  async getApiInfo(): Promise<ApiResponse<any>> {
    return this.get('/info', false);
  }
}

// 🏭 INSTANCIA SINGLETON DEL SERVICIO
export const apiService = new ApiService();

// 🎯 EXPORTAR TIPOS Y CONSTANTES ÚTILES
export { API_CONFIG, STORAGE_KEYS };
export type { ApiResponse, AppError };
