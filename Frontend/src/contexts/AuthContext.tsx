//Conteto Global de autenticacion 

//importar dependencais
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authService } from '../services/auth'; //Servicio de autenticacion
import { User, LoginCredentials, LoginResponse } from '../types'; //tipos TypeScript

//Interfaz de contexto
interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    //funcion de auntenticacin
    login: (credentials: LoginCredentials) => Promise<LoginResponse>;
    logout: () => Promise<void>;
    refresh: () => Promise<void>;
    //verificar permiso
    canDelete: () => boolean;
    canEdit: () => boolean;
    hasRole: (role: 'admin' | 'coordinador') => boolean;

}
const AuthContext = createContext<AuthContextType | undefined>(undefined);
interface AuthProviderProps {
    children: ReactNode;
}
export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    useEffect(() => {
        checkAuthStatus().finally(() => setIsLoading(false));
    }, []);

    const checkAuthStatus = async () => {
        try {
            setIsLoading(true);
            const isAuth = await authService.isAuthenticated();
            if (isAuth) {
                const isValideToken = await authService.veryfyToken();
                if (isValideToken) {
                    const userData = await authService.getCurrentUser();
                    setUser(userData);
                } else {
                    await authService.clearAuthData();
                    setUser(null);
                }
            } else {
                setUser(null);
            }
        } catch (error) {
            console.error('Error verificaion autenticacion', error);
            await authService.clearAuthData();
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    };

    //proceso de inicio de sesion login
    const login = async (credentials: LoginCredentials): Promise<LoginResponse> => {
        setIsLoading(true);
        try {
            const response = await authService.login(credentials);
            if (response.success && response.data) {
                setUser(response.data.user);
                return response;
            } else {
                setUser(null);
                return { success: false, message: 'Error en login' };
            }
        } catch (error) {
            console.error('Error en login', error);
            setUser(null);
            return { success: false, message: 'Error en login' };
        } finally {
            setIsLoading(false);
        }
    };
    //cierre de sesion usuario
    const logout = async (): Promise<void> => {
        try {
            setIsLoading(true);

            await authService.logout();
            setUser(null);
        } catch (error) {
            console.warn('Error en logout', error);
        } finally {
            setIsLoading(false);
        }

    };
    // refresca los datos de usuario  actual sin haver login de nuevo
    const refresh = async (): Promise<void> => {
        try {
            if (user) {
                const userData = await authService.getCurrentUser();
                setUser(userData);
            }
        } catch (error) {
            console.warn('Error al refrescar datos de usuario', error);
            await logout();
        }
    };

    //Permisos de elimina solo admin

    const canDelete = (): boolean => {
        return user?.role === 'admin';
    };

    const canEdit = (): boolean => {
        return user?.role === 'admin' || user?.role === 'coordinador';
    };
    const hasRole = (role: 'admin' | 'coordinador'): boolean => {
        return user?.role === role;
    };

    const isAuthenticated = !!user;

    //Datos de las funciones que estaran disponibles en app
    const value: AuthContextType = {
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        refresh,
        canDelete,
        canEdit,
        hasRole,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
    export const useAuth=(): AuthContextType => {
        const context = useContext(AuthContext);
        if (!context) {
            throw new Error('useAuth debe ser usado dentro de un AuthProvider');
        }
        return context;
    };

    export {AuthContext};
    export default AuthProvider;
