import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';
import { Category } from '../types';
import { globalStyles } from '../styles';

const CategoriesScreen = () => {
  const { canEdit, canDelete } = useAuth();

  // Estados principales
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  // Estados del formulario
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  // Cargar categorías al montar el componente
  useEffect(() => {
    loadCategories();
  }, []);

  // Función para cargar categorías
  const loadCategories = async () => {
    try {
      const response = await apiService.get<Category[]>('/categories');
      if (response.success && response.data) {
        setCategories(Array.isArray(response.data) ? response.data : []);
      } else {
        setCategories([]);
      }
    } catch (error) {
      console.error('Error al cargar categorías:', error);
      Alert.alert('Error', 'No se pudieron cargar las categorías');
      setCategories([]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Manejar refresh
  const handleRefresh = () => {
    setIsRefreshing(true);
    loadCategories();
  };

  // Abrir modal para crear nueva categoría
  const openCreateModal = () => {
    if (!canEdit()) {
      Alert.alert('Sin permisos', 'No tienes permisos para crear categorías');
      return;
    }
    
    setEditingCategory(null);
    setFormData({ name: '', description: '' });
    setIsModalVisible(true);
  };

  // Abrir modal para editar categoría
  const openEditModal = (category: Category) => {
    if (!canEdit()) {
      Alert.alert('Sin permisos', 'No tienes permisos para editar categorías');
      return;
    }

    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
    });
    setIsModalVisible(true);
  };

  // Cerrar modal
  const closeModal = () => {
    setIsModalVisible(false);
    setEditingCategory(null);
    setFormData({ name: '', description: '' });
  };

  // Guardar categoría (crear o editar)
  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'El nombre es requerido');
      return;
    }

    try {
      if (editingCategory) {
        // Actualizar categoría existente
        const response = await apiService.put(`/categories/${editingCategory._id}`, formData);
        if (response.success) {
          Alert.alert('Éxito', 'Categoría actualizada correctamente');
          closeModal();
          await loadCategories();
        }
      } else {
        // Crear nueva categoría
        const response = await apiService.post('/categories', formData);
        if (response.success) {
          Alert.alert('Éxito', 'Categoría creada correctamente');
          closeModal();
          await loadCategories();
        }
      }
    } catch (error: any) {
      console.error('Error al guardar categoría:', error);
      Alert.alert('Error', error.message || 'Error al guardar la categoría');
    }
  };

  // Eliminar categoría
  const handleDelete = async (category: Category) => {
    if (!canDelete()) {
      Alert.alert('Sin permisos', 'No tienes permisos para eliminar categorías');
      return;
    }

    Alert.alert(
      'Confirmar eliminación',
      `¿Estás seguro de que quieres eliminar la categoría "${category.name}"? Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await apiService.delete(`/categories/${category._id}`);
              if (response.success) {
                Alert.alert('Éxito', 'Categoría eliminada correctamente');
                await loadCategories();
              }
            } catch (error: any) {
              console.error('Error al eliminar categoría:', error);
              const errorMessage = error.message || 'Error al eliminar la categoría';
              
              if (errorMessage.includes('subcategorías asociadas') || errorMessage.includes('productos asociados')) {
                Alert.alert(
                  'No se puede eliminar',
                  'Esta categoría tiene subcategorías o productos asociados.\n\nPara eliminarla primero debes:\n• Eliminar todas las subcategorías y productos\n• O cambiarlos a otra categoría',
                  [{ text: 'Entendido', style: 'default' }]
                );
              } else {
                Alert.alert('Error', errorMessage);
              }
            }
          }
        }
      ]
    );
  };

  // Alternar estado activo/inactivo
  const handleToggleStatus = async (category: Category) => {
    const action = category.isActive ? 'desactivar' : 'activar';
    const warningMessage = category.isActive 
      ? 'Al desactivar esta categoría, también se desactivarán todas las subcategorías y productos asociados.'
      : 'Al activar esta categoría, podrás gestionar sus subcategorías y productos nuevamente.';

    Alert.alert(
      `${action.charAt(0).toUpperCase() + action.slice(1)} categoría`,
      `¿Estás seguro de que deseas ${action} la categoría "${category.name}"?\n\n${warningMessage}`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: action.charAt(0).toUpperCase() + action.slice(1),
          style: category.isActive ? 'destructive' : 'default',
          onPress: async () => {
            try {
              const response = await apiService.put(`/categories/${category._id}/toggle-active`);
              if (response.success) {
                Alert.alert('Éxito', 'Estado de categoría actualizado correctamente');
                await loadCategories();
              }
            } catch (error: any) {
              console.error('Error al cambiar estado:', error);
              Alert.alert('Error', error.message || 'Error al cambiar el estado de la categoría');
            }
          },
        },
      ]
    );
  };
  // Componente de tarjeta de categoría
  const CategoryCard = ({ category, ...props }) => (
    <View style={[globalStyles.card, { marginBottom: 16 }]}>
      <View style={globalStyles.cardHeader}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Text style={[
              globalStyles.titleText, 
              !category.isActive && { opacity: 0.6 }
            ]}>
              {category.name}
            </Text>
            <View style={{
              marginLeft: 12,
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 12,
              backgroundColor: category.isActive ? '#E8F5E8' : '#FFF3E0',
            }}>
              <Text style={{
                fontSize: 12,
                color: category.isActive ? '#2E7D32' : '#F57C00',
                fontWeight: '600',
              }}>
                {category.isActive ? 'Activa' : 'Inactiva'}
              </Text>
            </View>
          </View>
          
          {category.description && (
            <Text style={[
              globalStyles.subtitleText, 
              !category.isActive && { opacity: 0.6 }
            ]}>
              {category.description}
            </Text>
          )}
          
          <Text style={globalStyles.captionText}>
            Creada: {new Date(category.createdAt).toLocaleDateString()}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity
            style={{
              marginRight: 8,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 8,
              backgroundColor: category.isActive ? '#FF5722' : '#4CAF50',
            }}
            onPress={() => handleToggleStatus(category)}
          >
            <Text style={{ color: 'white', fontSize: 12, fontWeight: '600' }}>
              {category.isActive ? 'Desactivar' : 'Activar'}
            </Text>
          </TouchableOpacity>

          {canEdit() && (
            <TouchableOpacity
              style={{
                marginRight: 8,
                padding: 8,
                borderRadius: 8,
                backgroundColor: '#2196F3',
              }}
              onPress={() => openEditModal(category)}
            >
              <Ionicons name="pencil" size={16} color="white" />
            </TouchableOpacity>
          )}

          {canDelete() && (
            <TouchableOpacity
              style={{
                padding: 8,
                borderRadius: 8,
                backgroundColor: '#F44336',
              }}
              onPress={() => handleDelete(category)}
            >
              <Ionicons name="trash" size={16} color="white" />
            </TouchableOpacity>
          )}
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
          Cargando categorías...
        </Text>
      </View>
    );
  }

  return (
    <View style={globalStyles.screenContainer}>
      {/* Header */}
      <View style={globalStyles.screenHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="folder" size={24} color="#333" style={{ marginRight: 8 }} />
          <Text style={globalStyles.headerTitle}>Categorías</Text>
        </View>        {canEdit() && (
          <TouchableOpacity 
            style={[globalStyles.primaryButton, { flexDirection: 'row', alignItems: 'center' }]} 
            onPress={openCreateModal}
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
      >        {categories.length === 0 ? (
          <View style={globalStyles.emptyStateContainer}>
            <Ionicons name="folder-open-outline" size={64} color="#ccc" />
            <Text style={globalStyles.emptyStateText}>
              No hay categorías
            </Text>
            <Text style={globalStyles.emptyStateSubtext}>
              {canEdit() ? 'Toca "Agregar" para crear la primera categoría' : 'No se han creado categorías aún'}
            </Text>
          </View>
        ) : (
          categories.map((category) => (
            <CategoryCard key={category._id} category={category} />
          ))
        )}
      </ScrollView>      {/* Modal */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={closeModal}
      >
        <View style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: 'rgba(0,0,0,0.5)',
          padding: 20,
        }}>
          <View style={[globalStyles.card, { width: '100%', maxWidth: 400 }]}>
            {/* Header del modal */}
            <View style={{ 
              flexDirection: 'row', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginBottom: 20 
            }}>
              <Text style={globalStyles.titleText}>
                {editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {/* Formulario */}
            <View style={globalStyles.inputContainer}>
              <Text style={globalStyles.inputLabel}>
                Nombre *
              </Text>
              <TextInput
                style={globalStyles.textInput}
                value={formData.name}
                onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
                placeholder="Ej: Electrónicos"
                placeholderTextColor="#999"
              />
            </View>

            <View style={globalStyles.inputContainer}>
              <Text style={globalStyles.inputLabel}>
                Descripción
              </Text>
              <TextInput
                style={[globalStyles.textInput, {
                  height: 80,
                  textAlignVertical: 'top',
                }]}
                value={formData.description}
                onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
                placeholder="Descripción de la categoría..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={4}
              />
            </View>

            {/* Botones */}
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16 }}>
              <TouchableOpacity
                style={globalStyles.secondaryButton}
                onPress={closeModal}
              >
                <Text style={globalStyles.secondaryButtonText}>
                  Cancelar
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[globalStyles.primaryButton, { marginLeft: 12, minWidth: 100 }]}
                onPress={handleSave}
              >
                <Text style={globalStyles.primaryButtonText}>
                  {editingCategory ? 'Actualizar' : 'Crear'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default CategoriesScreen;