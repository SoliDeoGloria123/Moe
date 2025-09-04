import React, { useState } from "react";
import { 
    View, 
    Text,
    TextInput,
    TouchableOpacity,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
} from 'react-native'
import { useAuth } from '../contexts/AuthContext';
import { LoginCredentials } from '../types'
import { globalStyles, colors } from '../styles';

// Componente principal del login
const LoginScreen: React.FC = () => {
    const { login, isLoading } = useAuth();
    // Estado del formulario
    const [credentials, setCredentials] = useState<LoginCredentials>({
        email: '',
        password: '',
    });

    //Estado de visibilidad de contraseña
    const [isPasswordVisible, serIspasswordVisible] = useState(false);

    //Funcion para manejar cambios en los campos
    const handleInputChange = (field: keyof LoginCredentials, value: string) => {
        setCredentials(prev => ({
            ...prev,
            [field]: value.trim(),
        }));
    };
    // Funcion para validar formulario
    const validateForm = (): boolean => {
        if (!credentials.email) {
            Alert.alert('Error', 'Por favor ingresa tu email o username');
            return false;
        }
        //validar que la contraseña no este vacia 
        if(!credentials.password){
            Alert.alert('Error', 'Por favor ingresa tu contraseña');
            return false;
        }        //validar permitir email o username
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const isEmail = emailRegex.test(credentials.email) && credentials.email.includes('@');
        const isUsername = credentials.email.length >= 3 && !isEmail;

        if(!isEmail && !isUsername){
            Alert.alert('Error', 'Por favor ingresa un email o username (minimo 3 caracteres)');
            return false;
        }
        return true;  
    };
    const handleLogin = async () => {
        if (!validateForm()) return;

        try {
            const response = await login(credentials);
            if (!response.success) {
                Alert.alert('Error', response.message || 'Error en el login');
            }else{
                Alert.alert('Éxito', response.message || 'Bienvenido');
            }
        } catch (error: any) {
            Alert.alert('Error de conexion', error.message || 'No se pudo conectar con el servidor');
        }
    };
};