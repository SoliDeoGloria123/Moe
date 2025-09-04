import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';
import { Product } from '../types';
import { globalStyles } from '../styles';

const ProductsScreen = () => {
  const { canEdit, canDelete } = useAuth();
  
  // Estados principales
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Cargar productos al montar el componente
  useEffect(() => {
    loadProducts();
  }, []);

  // Función para cargar productos
  const loadProducts = async () => {
    try {
      const response = await apiService.get<Product[]>('/products');
      if (response.success && response.data) {
        setProducts(Array.isArray(response.data) ? response.data : []);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Error al cargar productos:', error);
      Alert.alert('Error', 'No se pudieron cargar los productos');
      setProducts([]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Manejar refresh
  const handleRefresh = () => {
    setIsRefreshing(true);
    loadProducts();
  };  // Componente de tarjeta de producto
  const ProductCard = ({ product, ...props }) => (
    <View style={[globalStyles.card, { marginBottom: 16 }]}>
      <View style={globalStyles.cardHeader}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Text style={[
              globalStyles.titleText, 
              !product.isActive && { opacity: 0.6 }
            ]}>
              {product.name}
            </Text>
            <View style={{
              marginLeft: 12,
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 12,
              backgroundColor: product.isActive ? '#E8F5E8' : '#FFF3E0',
            }}>
              <Text style={{
                fontSize: 12,
                color: product.isActive ? '#2E7D32' : '#F57C00',
                fontWeight: '600',
              }}>
                {product.isActive ? 'Activo' : 'Inactivo'}
              </Text>
            </View>
          </View>
          
          <Text style={[
            globalStyles.subtitleText, 
            !product.isActive && { opacity: 0.6 }
          ]}>
            SKU: {product.sku}
          </Text>

          <Text style={[
            globalStyles.subtitleText, 
            !product.isActive && { opacity: 0.6 }
          ]}>
            Precio: ${product.price.toLocaleString()}
          </Text>

          <Text style={globalStyles.captionText}>
            Stock: {product.stock.quantity} | Min: {product.stock.minStock}
          </Text>
        </View>
      </View>
    </View>
  );

  // Pantalla de carga
  if (isLoading && !isRefreshing) {
    return (
      <View style={globalStyles.loadingContainer}>
        <ActivityIndicator size="large" color="#4ECDC4" />
        <Text style={globalStyles.loadingText}>
          Cargando productos...
        </Text>
      </View>
    );
  }

  return (
    <View style={globalStyles.screenContainer}>
      {/* Header */}
      <View style={globalStyles.screenHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="cube" size={24} color="#333" style={{ marginRight: 8 }} />
          <Text style={globalStyles.headerTitle}>Productos</Text>
        </View>
        {canEdit() && (
          <TouchableOpacity 
            style={[globalStyles.primaryButton, { flexDirection: 'row', alignItems: 'center' }]} 
            onPress={() => Alert.alert('Próximamente', 'Función de agregar producto en desarrollo')}
          >
            <Ionicons name="add" size={20} color="white" style={{ marginRight: 4 }} />
            <Text style={globalStyles.primaryButtonText}>Agregar</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Contenido */}
      <ScrollView
        style={globalStyles.content}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      >        {products.length === 0 ? (
          <View style={globalStyles.emptyStateContainer}>
            <Ionicons name="cube-outline" size={64} color="#ccc" />
            <Text style={globalStyles.emptyStateText}>
              No hay productos
            </Text>
            <Text style={globalStyles.emptyStateSubtext}>
              {canEdit() ? 'Toca "Agregar" para crear el primer producto' : 'No se han creado productos aún'}
            </Text>
          </View>
        ) : (
          products.map((product, index) => (
            <ProductCard key={product._id || index} product={product} />
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default ProductsScreen;
