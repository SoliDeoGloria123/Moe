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
const LoginScreen = () => {
    const { login, isLoading } = useAuth();    // Estado del formulario
    const [credentials, setCredentials] = useState({
        email: '',
        password: '',
    });

    //Estado de visibilidad de contraseña
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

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
        if (!credentials.password) {
            Alert.alert('Error', 'Por favor ingresa tu contraseña');
            return false;
        }        //validar permitir email o username
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const isEmail = emailRegex.test(credentials.email) && credentials.email.includes('@');
        const isUsername = !isEmail && credentials.email.length >= 3;

        if (!isEmail && !isUsername) {
            Alert.alert('Error', 'Por favor ingresa un email o username (mínimo 3 caracteres)');
            return false;
        }
        return true;
    };    const handleLogin = async () => {
        if (!validateForm()) return;

        try {
            const response = await login(credentials);
            if (!response.success) {
                Alert.alert('Error', response.message || 'Error en el login');
            } else {
                Alert.alert('Éxito', response.message || 'Bienvenido');
            }
        } catch (error: any) {
            Alert.alert('Error de conexión', error.message || 'No se pudo conectar con el servidor');
        }
    };

    return (
        <KeyboardAvoidingView style={globalStyles.loginContainer} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView contentContainerStyle={globalStyles.loginScrollContainer}
                keyboardShouldPersistTaps="handled">
                <View style={globalStyles.loginLogoContainer}>
                    <Text style={globalStyles.loginLogoText}>Logo</Text>
                    <Text style={globalStyles.loginAppTitle}>APP</Text>
                    <Text style={globalStyles.loginSubtitle}>Subtítulo</Text>
                </View>

                <View style={globalStyles.loginContainer}>
                    <Text style={globalStyles.inputLabel}>email o Username</Text>
                    <TextInput
                        style={globalStyles.textInput}
                        value={credentials.email}
                        onChangeText={(value: string) => handleInputChange('email', value)}
                        autoCapitalize="admin o admin@ejemplo.com"
                        placeholderTextColor="#999"
                        keyboardType="email-address"
                        autoCorrect={false}
                        editable={!isLoading}

                    />
                </View>

                <View style={globalStyles.loginContainer}>
                    <Text style={globalStyles.inputLabel}>Contraseña</Text>
                    <View style={globalStyles.loginPasswordContainer}>
                        <TextInput
                            style={globalStyles.textInput}
                            value={credentials.password}
                            onChangeText={(value: string) => handleInputChange('password', value)}
                            placeholder="Ingresa tu contraseña"
                            placeholderTextColor="#999"
                            secureTextEntry={!isPasswordVisible}
                            autoCapitalize="none"
                            autoCorrect={false}
                            editable={!isLoading}
                        />

                        <TouchableOpacity style={globalStyles.loginEyeButton} onPress={() => setIsPasswordVisible(!isPasswordVisible)} disabled={isLoading}>
                            <Text style={globalStyles.loginEyeButtonText}>{isPasswordVisible ? 'Ocultar' : 'Mostrar'} </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <TouchableOpacity style={[globalStyles.loginButton, isLoading && globalStyles.loginButtonDisabled]} onPress={handleLogin} disabled={isLoading}>
                    {isLoading ? (
                    <ActivityIndicator color="#fffff" size="small" />
                    ) :(<Text style={globalStyles.loginButtonText}>Ingresar</Text>)}
                </TouchableOpacity>

                <View style={globalStyles.loginInfoContainer}>
                    <Text style={globalStyles.loginInfoText}>us las credenciales del sistema</Text>
                   {/*provicional minetrsa desarrollo*/}
                   <Text style={globalStyles.loginDemoText}>Admin:Admin / Admin123 {'/n'}
                    Coordinador / coordinador /coordi123
                   </Text>

                </View>
            </ScrollView>
        </KeyboardAvoidingView>

    );
};

export default LoginScreen;