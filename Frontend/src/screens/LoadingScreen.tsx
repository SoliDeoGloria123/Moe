// Pantalla de carga se muestra mientras se realiza una accion

import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';

import { globalStyles, colors } from '../styles';
//Componentes de pantalla cargar
const LoadingScreen = () => {
    return (
        //contenido principal
        <View style={globalStyles.loadingContainer}>
            <View style={globalStyles.loadingContent}>
                <Text style={globalStyles.appLogo}>Logo</Text>
                <Text style={globalStyles.appName}>Mi app</Text>
                <Text style={globalStyles.appSubtitle}>sistema de gestion</Text>

                <View style={globalStyles.loadingIndicatorText}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={globalStyles.loadingText}>Cargando...</Text>
                </View>
            </View>
        </View>
    );

};

export default LoadingScreen;