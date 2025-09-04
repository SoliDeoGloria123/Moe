// 🏠 PANTALLA PRINCIPAL (HOME/DASHBOARD)
// Esta pantalla muestra el resumen del sistema y accesos rápidos

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { apiService } from '../services/api';
import { globalStyles, colors } from '../styles';
import type { MainTabParamList } from '../types/navigation';

// 📊 INTERFAZ DE ESTADÍSTICAS DEL DASHBOARD
interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalCategories: number;
  totalSubcategories: number;
  activeCategories: number;
  inactiveCategories: number;
  activeProducts: number;
  inactiveProducts: number;
}

// 🏠 COMPONENTE PRINCIPAL DE LA PANTALLA HOME
const HomeScreen = () => {
  const { user, logout, hasRole, canEdit, canDelete } = useAuth();
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();

  // 📊 ESTADO DE LAS ESTADÍSTICAS
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalCategories: 0,
    totalProducts: 0,
    totalSubcategories: 0,
    activeCategories: 0,
    inactiveCategories: 0,
    activeProducts: 0,
    inactiveProducts: 0,
  });

  // 🔄 ESTADO DE CARGA Y REFRESH
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // ⚡ EFECTO PARA CARGAR DATOS AL MONTAR EL COMPONENTE
  useEffect(() => {
    loadDashboardData();
  }, []);

  // 📈 OBTENER LAS ESTADÍSTICAS
  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      const [categoriesRes, subcategoriesRes, productsRes, usersRes] = await Promise.all([
        apiService.get('/categories'),
        apiService.get('/subcategories'),
        apiService.get('/products'),
        hasRole('admin') ? apiService.get('/users') : Promise.resolve({ success: true, data: [] })
      ]);

      const categories = Array.isArray(categoriesRes.data) ? categoriesRes.data : [];
      const subcategories = Array.isArray(subcategoriesRes.data) ? subcategoriesRes.data : [];
      const products = Array.isArray(productsRes.data) ? productsRes.data : [];
      const users = Array.isArray(usersRes.data) ? usersRes.data : [];

      setStats({
        totalUsers: users.length,
        totalCategories: categories.length,
        totalSubcategories: subcategories.length,
        totalProducts: products.length,
        activeCategories: categories.filter((c: any) => c.isActive).length,
        inactiveCategories: categories.filter((c: any) => !c.isActive).length,
        activeProducts: products.filter((p: any) => p.isActive).length,
        inactiveProducts: products.filter((p: any) => !p.isActive).length,
      });

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      Alert.alert('Error', 'No se pudieron cargar las estadísticas');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // 🔄 MANEJAR REFRESH
  const handleRefresh = () => {
    setIsRefreshing(true);
    loadDashboardData();
  };

  // 🚪 MANEJAR CERRAR SESIÓN
  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Salir', 
          style: 'destructive',
          onPress: logout
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={globalStyles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={globalStyles.loadingIndicatorText}>Cargando estadísticas...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={globalStyles.container}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
      }
    >
      {/* 👋 HEADER DE BIENVENIDA */}
      <View style={globalStyles.homeHeader}>
        <View>
          <Text style={globalStyles.userWelcomeText}>Bienvenido,</Text>
          <Text style={globalStyles.userName}>
            {user?.firstName || 'Usuario'} {user?.lastName || ''}
          </Text>
          <Text style={globalStyles.userRole}>
            {user?.role === 'admin' ? 'Administrador' : 'Coordinador'}
          </Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={globalStyles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color={colors.textLight} />
        </TouchableOpacity>
      </View>

      {/* 📊 SECCIÓN DE ESTADÍSTICAS */}
      <View style={globalStyles.homeSection}>
        <Text style={globalStyles.homeSectionTitle}>📊 Estadísticas</Text>

        <View style={globalStyles.homeGrid}>
          {hasRole('admin') && (
            <View style={globalStyles.homeCard}>
              <View style={globalStyles.homeCardHeader}>
                <Text style={globalStyles.homeCardIcon}>👥</Text>
                <Text style={globalStyles.homeCardTitle}>Usuarios</Text>
              </View>
              <Text style={[globalStyles.homeCardValue, { color: colors.primary }]}>
                {stats.totalUsers}
              </Text>
            </View>
          )}
          
          <View style={globalStyles.homeCard}>
            <View style={globalStyles.homeCardHeader}>
              <Text style={globalStyles.homeCardIcon}>📁</Text>
              <Text style={globalStyles.homeCardTitle}>Categorías</Text>
            </View>
            <Text style={[globalStyles.homeCardValue, { color: colors.success }]}>
              {stats.totalCategories}
            </Text>
          </View>

          <View style={globalStyles.homeCard}>
            <View style={globalStyles.homeCardHeader}>
              <Text style={globalStyles.homeCardIcon}>📂</Text>
              <Text style={globalStyles.homeCardTitle}>Subcategorías</Text>
            </View>
            <Text style={[globalStyles.homeCardValue, { color: colors.coordinator }]}>
              {stats.totalSubcategories}
            </Text>
          </View>

          <View style={globalStyles.homeCard}>
            <View style={globalStyles.homeCardHeader}>
              <Text style={globalStyles.homeCardIcon}>📦</Text>
              <Text style={globalStyles.homeCardTitle}>Productos</Text>
            </View>
            <Text style={[globalStyles.homeCardValue, { color: colors.accent }]}>
              {stats.totalProducts}
            </Text>
          </View>
        </View>
      </View>

      {/* ⚡ SECCIÓN DE ACCIONES RÁPIDAS */}
      <View style={globalStyles.homeSection}>
        <Text style={globalStyles.homeSectionTitle}>⚡ Acciones Rápidas</Text>

        <View style={globalStyles.homeGrid}>
          <TouchableOpacity 
            style={[globalStyles.homeActionButton, { borderColor: colors.success }]}
            onPress={() => navigation.navigate('Categories')}
          >
            <Text style={[globalStyles.homeActionIcon, { color: colors.success }]}>📁</Text>
            <Text style={[globalStyles.homeActionTitle, { color: colors.success }]}>
              Ver Categorías
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[globalStyles.homeActionButton, { borderColor: colors.coordinator }]}
            onPress={() => navigation.navigate('Subcategories')}
          >
            <Text style={[globalStyles.homeActionIcon, { color: colors.coordinator }]}>📂</Text>
            <Text style={[globalStyles.homeActionTitle, { color: colors.coordinator }]}>
              Ver Subcategorías
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[globalStyles.homeActionButton, { borderColor: colors.accent }]}
            onPress={() => navigation.navigate('Products')}
          >
            <Text style={[globalStyles.homeActionIcon, { color: colors.accent }]}>📦</Text>
            <Text style={[globalStyles.homeActionTitle, { color: colors.accent }]}>
              Ver Productos
            </Text>
          </TouchableOpacity>

          {hasRole('admin') && (
            <TouchableOpacity 
              style={[globalStyles.homeActionButton, { borderColor: colors.primary }]}
              onPress={() => navigation.navigate('Users')}
            >
              <Text style={[globalStyles.homeActionIcon, { color: colors.primary }]}>👥</Text>
              <Text style={[globalStyles.homeActionTitle, { color: colors.primary }]}>
                Gestionar Usuarios
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ℹ️ SECCIÓN DE INFORMACIÓN */}
      <View style={globalStyles.homeSection}>
        <Text style={globalStyles.homeSectionTitle}>ℹ️ Información</Text>
        
        <View style={globalStyles.homeInfoCard}>
          <Text style={globalStyles.homeInfoText}>
            Sistema de gestión de inventario con control de acceso basado en roles.
            Permite administrar categorías, subcategorías, productos y usuarios.
          </Text>
          <Text style={globalStyles.homeInfoSubText}>
            Rol: {user?.role === 'admin' ? 'Administrador' : 'Coordinador'} | 
            Usuario: {user?.username} | Versión: 1.0.0
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

export default HomeScreen;
