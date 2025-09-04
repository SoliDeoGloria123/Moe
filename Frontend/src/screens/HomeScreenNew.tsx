// 🏠 PANTALLA PRINCIPAL (HOME/DASHBOARD)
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
import { globalStyles } from '../styles';
import type { MainTabParamList } from '../types/navigation';

const HomeScreen = () => {
  const { user, logout, hasRole, canEdit, canDelete } = useAuth();
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCategories: 0,
    totalProducts: 0,
    totalSubcategories: 0,
    activeCategories: 0,
    inactiveCategories: 0,
    activeProducts: 0,
    inactiveProducts: 0,
  });

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      const [categoriesRes, subcategoriesRes, productsRes, usersRes] = await Promise.all([
        apiService.get('/categories'),
        apiService.get('/subcategories'),
        apiService.get('/products'),
        hasRole('admin') ? apiService.get('/users') : Promise.resolve({ success: true, data: [] })
      ]);      const categories = Array.isArray(categoriesRes.data) ? categoriesRes.data : [];
      const subcategories = Array.isArray(subcategoriesRes.data) ? subcategoriesRes.data : [];
      const products = Array.isArray(productsRes.data) ? productsRes.data : [];
      const users = Array.isArray(usersRes.data) ? usersRes.data : [];

      setStats({
        totalCategories: categories.length,
        totalSubcategories: subcategories.length,
        totalProducts: products.length,
        totalUsers: users.length,
        activeCategories: categories.filter((c: any) => c.isActive !== false).length,
        inactiveCategories: categories.filter((c: any) => c.isActive === false).length,
        activeProducts: products.filter((p: any) => p.isActive !== false).length,
        inactiveProducts: products.filter((p: any) => p.isActive === false).length,
      });

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      Alert.alert('Error', 'No se pudieron cargar las estadísticas');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadDashboardData();
  };

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: logout
        }
      ]
    );
  };

  // Componente de tarjeta de estadística
  const StatCard = ({ title, value, icon, color = '#007AFF', onPress }) => (
    <TouchableOpacity 
      style={[globalStyles.card, { flex: 1, margin: 8, minHeight: 100 }]} 
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={{ alignItems: 'center' }}>
        <Ionicons name={icon} size={32} color={color} />
        <Text style={[globalStyles.titleText, { fontSize: 24, marginTop: 8, color }]}>
          {value}
        </Text>
        <Text style={[globalStyles.bodyText, { textAlign: 'center', marginTop: 4 }]}>
          {title}
        </Text>
      </View>
    </TouchableOpacity>
  );

  // Componente de acción rápida
  const QuickAction = ({ title, subtitle, icon, color, onPress }) => (
    <TouchableOpacity 
      style={[globalStyles.card, { flexDirection: 'row', alignItems: 'center', marginBottom: 12 }]}
      onPress={onPress}
    >
      <View style={{ 
        width: 50, 
        height: 50, 
        backgroundColor: color + '20', 
        borderRadius: 25, 
        justifyContent: 'center', 
        alignItems: 'center',
        marginRight: 16 
      }}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={globalStyles.titleText}>{title}</Text>
        <Text style={globalStyles.captionText}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#666" />
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={globalStyles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={[globalStyles.bodyText, { marginTop: 16 }]}>
          Cargando dashboard...
        </Text>
      </View>
    );
  }

  return (
    <View style={globalStyles.container}>
      {/* Header */}
      <View style={globalStyles.screenHeader}>
        <View style={{ flex: 1 }}>
          <Text style={globalStyles.headerTitle}>
            ¡Hola, {user?.firstName || user?.username}!
          </Text>
          <Text style={[globalStyles.captionText, { marginTop: 4 }]}>
            {user?.role === 'admin' ? '👑 Administrador' : '📋 Coordinador'}
          </Text>
        </View>
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#FF3B30" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={globalStyles.content}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Estadísticas Principales */}
        <Text style={[globalStyles.titleText, { marginBottom: 16 }]}>📊 Resumen General</Text>
        
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -8 }}>
          <StatCard
            title="Categorías"
            value={stats.totalCategories}
            icon="folder-outline"
            color="#FF9500"
            onPress={() => navigation.navigate('Categories')}
          />
          <StatCard
            title="Subcategorías"
            value={stats.totalSubcategories}
            icon="folder-open-outline"
            color="#34C759"
            onPress={() => navigation.navigate('Subcategories')}
          />
          <StatCard
            title="Productos"
            value={stats.totalProducts}
            icon="cube-outline"
            color="#007AFF"
            onPress={() => navigation.navigate('Products')}
          />
          {hasRole('admin') && (
            <StatCard
              title="Usuarios"
              value={stats.totalUsers}
              icon="people-outline"
              color="#FF3B30"
              onPress={() => navigation.navigate('Users')}
            />
          )}
        </View>

        {/* Estadísticas Detalladas */}
        {stats.totalCategories > 0 && (
          <>
            <Text style={[globalStyles.titleText, { marginTop: 32, marginBottom: 16 }]}>
              📈 Estado de Datos
            </Text>
            
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -8 }}>              <StatCard
                title="Categorías Activas"
                value={stats.activeCategories}
                icon="checkmark-circle-outline"
                color="#34C759"
                onPress={() => navigation.navigate('Categories')}
              />
              <StatCard
                title="Categorías Inactivas"
                value={stats.inactiveCategories}
                icon="close-circle-outline"
                color="#FF3B30"
                onPress={() => navigation.navigate('Categories')}
              />
              <StatCard
                title="Productos Activos"
                value={stats.activeProducts}
                icon="checkmark-circle-outline"
                color="#34C759"
                onPress={() => navigation.navigate('Products')}
              />
              <StatCard
                title="Productos Inactivos"
                value={stats.inactiveProducts}
                icon="close-circle-outline"
                color="#FF3B30"
                onPress={() => navigation.navigate('Products')}
              />
            </View>
          </>
        )}

        {/* Acciones Rápidas */}
        <Text style={[globalStyles.titleText, { marginTop: 32, marginBottom: 16 }]}>
          ⚡ Acciones Rápidas
        </Text>

        {canEdit() && (
          <QuickAction
            title="Gestionar Categorías"
            subtitle="Crear, editar y organizar categorías"
            icon="folder"
            color="#FF9500"
            onPress={() => navigation.navigate('Categories')}
          />
        )}

        <QuickAction
          title="Ver Productos"
          subtitle="Explorar el catálogo de productos"
          icon="cube"
          color="#007AFF"
          onPress={() => navigation.navigate('Products')}
        />

        <QuickAction
          title="Subcategorías"
          subtitle="Revisar subcategorías disponibles"
          icon="folder-open"
          color="#34C759"
          onPress={() => navigation.navigate('Subcategories')}
        />

        {hasRole('admin') && (
          <QuickAction
            title="Gestión de Usuarios"
            subtitle="Administrar usuarios del sistema"
            icon="people"
            color="#FF3B30"
            onPress={() => navigation.navigate('Users')}
          />
        )}

        <QuickAction
          title="Mi Perfil"
          subtitle="Ver y editar información personal"
          icon="person"
          color="#8E8E93"
          onPress={() => navigation.navigate('Profile')}
        />

        {/* Información del Sistema */}
        <View style={[globalStyles.card, { marginTop: 20, marginBottom: 40 }]}>
          <Text style={globalStyles.titleText}>ℹ️ Información del Sistema</Text>
          <Text style={[globalStyles.captionText, { marginTop: 8 }]}>
            Usuario: {user?.username}
          </Text>
          <Text style={globalStyles.captionText}>
            Rol: {user?.role === 'admin' ? 'Administrador' : 'Coordinador'}
          </Text>
          <Text style={globalStyles.captionText}>
            Último acceso: {user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Ahora'}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default HomeScreen;
