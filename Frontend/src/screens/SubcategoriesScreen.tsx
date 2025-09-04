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
import { globalStyles } from '../styles';

const SubcategoriesScreen = () => {
  const { canEdit, canDelete } = useAuth();
  
  // Estados principales
  const [subcategories, setSubcategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Cargar subcategorías al montar el componente
  useEffect(() => {
    loadSubcategories();
  }, []);

  // Función para cargar subcategorías
  const loadSubcategories = async () => {
    try {
      const response = await apiService.get('/subcategories');
      if (response.success && response.data) {
        setSubcategories(Array.isArray(response.data) ? response.data : []);
      } else {
        setSubcategories([]);
      }
    } catch (error) {
      console.error('Error al cargar subcategorías:', error);
      Alert.alert('Error', 'No se pudieron cargar las subcategorías');
      setSubcategories([]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Manejar refresh
  const handleRefresh = () => {
    setIsRefreshing(true);
    loadSubcategories();
  };
  // Componente de tarjeta de subcategoría
  const SubcategoryCard = ({ subcategory, ...props }) => (
    <View style={[globalStyles.card, { marginBottom: 16 }]}>
      <View style={globalStyles.cardHeader}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Text style={globalStyles.titleText}>
              {subcategory.name}
            </Text>
          </View>
          
          {subcategory.description && (
            <Text style={[globalStyles.bodyText, { marginBottom: 8 }]}>
              {subcategory.description}
            </Text>
          )}
          
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Ionicons name="folder-outline" size={16} color="#666" />
            <Text style={[globalStyles.captionText, { marginLeft: 4 }]}>
              {typeof subcategory.category === 'string' 
                ? subcategory.category 
                : subcategory.category?.name || 'Sin categoría'}
            </Text>
          </View>
        </View>

        {(canEdit() || canDelete()) && (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {canEdit() && (
              <TouchableOpacity 
                onPress={() => Alert.alert('Info', 'Función de editar próximamente')}
                style={{ marginLeft: 8 }}
              >
                <Ionicons name="pencil" size={20} color="#007AFF" />
              </TouchableOpacity>
            )}
            {canDelete() && (
              <TouchableOpacity 
                onPress={() => Alert.alert('Info', 'Función de eliminar próximamente')}
                style={{ marginLeft: 8 }}
              >
                <Ionicons name="trash" size={20} color="#FF3B30" />
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </View>
  );
  if (isLoading) {
    return (
      <View style={globalStyles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={[globalStyles.bodyText, { marginTop: 16 }]}>
          Cargando subcategorías...
        </Text>
      </View>
    );
  }

  return (
    <View style={globalStyles.container}>
      {/* Header */}
      <View style={globalStyles.screenHeader}>
        <Text style={globalStyles.headerTitle}>Subcategorías</Text>
        {canEdit() && (
          <TouchableOpacity 
            onPress={() => Alert.alert('Info', 'Función de agregar próximamente')}
            style={globalStyles.primaryButton}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {/* Contenido */}
      <ScrollView
        style={globalStyles.content}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      >
        {subcategories.length === 0 ? (
          <View style={globalStyles.emptyStateContainer}>
            <Ionicons name="folder-open-outline" size={64} color="#ccc" />            <Text style={globalStyles.emptyStateText}>
              No hay subcategorías
            </Text>
            <Text style={globalStyles.emptyStateSubtext}>
              {canEdit() ? 'Toca "+" para crear la primera subcategoría' : 'No se han creado subcategorías aún'}
            </Text>
          </View>        ) : (
          subcategories.map((subcategory, index) => 
            <SubcategoryCard subcategory={subcategory} key={subcategory._id || index} />
          )
        )}
      </ScrollView>
    </View>
  );
};

export default SubcategoriesScreen;


