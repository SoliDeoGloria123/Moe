import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, Alert, ActivityIndicator } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import type { MainTabParamList } from '../types/navigation';
import { apiService } from '../services/api';
import { globalStyles, colors, spacing } from '../styles';

interface DashboardStats {
    totalUsers: number;
    totalProducts: number;
    totalCategories: number;
    totalSubcategories: number;
}

const HomeScreen: React.FC = () => {
    const { user, logout, hasRole } = useAuth();
    const navigation = useNavigation<NavigationProp<MainTabParamList>>();

    const [stats, setStats] = useState<DashboardStats>({
        totalUsers: 0,
        totalCategories: 0,
        totalProducts: 0,
        totalSubcategories: 0,
    });

    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            const promises = [];

            if (hasRole('admin')) {
                promises.push(apiService.get('/users'));
            }
            
            promises.push(
                apiService.get('/categories'),
                apiService.get('/subcategories'),
                apiService.get('/products'),
            );

            const results = await Promise.all(promises);
            let userCount = 0;
            let resultIndex = 0;

            if (hasRole('admin')) {
                const usersResponse = results[resultIndex++];
                userCount = usersResponse.success && usersResponse.data && Array.isArray(usersResponse.data) ? usersResponse.data.length : 0;
            }

            const categoriesResponse = results[resultIndex];
            const subcategoriesResponse = results[resultIndex + 1];
            const productsResponse = results[resultIndex + 2];

            setStats({
                totalUsers: userCount,
                totalCategories: categoriesResponse.success && categoriesResponse.data && Array.isArray(categoriesResponse.data) ? categoriesResponse.data.length : 0,
                totalSubcategories: subcategoriesResponse.success && subcategoriesResponse.data && Array.isArray(subcategoriesResponse.data) ? subcategoriesResponse.data.length : 0,
                totalProducts: productsResponse.success && productsResponse.data && Array.isArray(productsResponse.data) ? productsResponse.data.length : 0,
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
                { text: 'Salir', style: 'destructive', onPress: logout },
            ]
        );
    };

    const StatCard: React.FC<{
        title: string;
        value: number;
        color: string;
        iconName: string;
    }> = ({ title, value, color, iconName }) => (
        <View style={[globalStyles.homeCard, { borderLeftColor: color, borderLeftWidth: 4 }]}>
            <View style={globalStyles.homeCardHeader}>
                <Ionicons name={iconName as any} size={32} color={color} />
                <View>
                    <Text style={globalStyles.homeCardTitle}>{title}</Text>
                    <Text style={[globalStyles.homeCardValue, { color }]}>{value}</Text>
                </View>
            </View>
        </View>
    );

    const QuickActionButton: React.FC<{
        title: string;
        iconName: string;
        onPress: () => void;
        color?: string;
    }> = ({ title, iconName, onPress, color = colors.primary }) => (
        <TouchableOpacity style={[globalStyles.homeActionButton, { borderColor: color }]} onPress={onPress}>
            <Ionicons name={iconName as any} size={20} color={color} style={globalStyles.homeActionIcon} />
            <Text style={[globalStyles.homeActionTitle, { color }]}>{title}</Text>
        </TouchableOpacity>
    );

    if (isLoading) {
        return (
            <View style={globalStyles.centerContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={globalStyles.loadingIndicatorText}>Cargando Dashboard...</Text>
            </View>
        );
    }

    return (
        <ScrollView 
            style={globalStyles.container} 
            refreshControl={
                <RefreshControl
                    refreshing={isRefreshing}
                    onRefresh={handleRefresh}
                    colors={[colors.primary]}
                />
            }
        >
            {/* Header */}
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

            {/* Estadísticas */}
            <View style={globalStyles.homeSection}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
                    <Ionicons name="bar-chart" size={24} color={colors.textPrimary} style={{ marginRight: spacing.sm }} />
                    <Text style={globalStyles.homeSectionTitle}>Resumen</Text>
                </View>
                
                <View style={globalStyles.homeGrid}>
                    {hasRole('admin') && (
                        <StatCard title="Usuarios" value={stats.totalUsers} color={colors.primary} iconName="people" />
                    )}
                    <StatCard title="Categorías" value={stats.totalCategories} color={colors.admin} iconName="folder" />
                    <StatCard title="Subcategorías" value={stats.totalSubcategories} color={colors.coordinator} iconName="albums" />
                    <StatCard title="Productos" value={stats.totalProducts} color={colors.accent} iconName="cube" />
                </View>
            </View>

            {/* Acciones rápidas */}
            <View style={globalStyles.homeSection}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
                    <Ionicons name="flash" size={24} color={colors.textPrimary} style={{ marginRight: spacing.sm }} />
                    <Text style={globalStyles.homeSectionTitle}>Acciones Rápidas</Text>
                </View>
                
                <View style={globalStyles.homeGrid}>
                    {hasRole('admin') && (
                        <QuickActionButton 
                            title="Gestión Usuarios" 
                            iconName="people" 
                            onPress={() => navigation.navigate('Users' as never)} 
                            color={colors.primary} 
                        />
                    )}
                    <QuickActionButton 
                        title="Ver Categorías" 
                        iconName="folder" 
                        onPress={() => navigation.navigate('Categories' as never)} 
                        color={colors.admin} 
                    />
                    <QuickActionButton 
                        title="Ver Subcategorías" 
                        iconName="albums" 
                        onPress={() => navigation.navigate('Subcategories' as never)} 
                        color={colors.coordinator} 
                    />
                    <QuickActionButton 
                        title="Ver Productos" 
                        iconName="cube" 
                        onPress={() => navigation.navigate('Products' as never)} 
                        color={colors.accent} 
                    />
                </View>
            </View>

            {/* Información del sistema */}
            <View style={globalStyles.homeSection}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
                    <Ionicons name="information-circle" size={24} color={colors.textPrimary} style={{ marginRight: spacing.sm }} />
                    <Text style={globalStyles.homeSectionTitle}>Información del Sistema</Text>
                </View>
                
                <View style={globalStyles.homeInfoCard}>
                    <Text style={globalStyles.homeInfoText}>
                        Bienvenido al sistema de gestión. Aquí puedes administrar {hasRole('admin') ? 'usuarios, ' : ''}
                        categorías, subcategorías y productos.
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
