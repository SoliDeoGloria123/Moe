// 📚 TIPOS GLOBALES DE LA APLICACIÓN
// Estos tipos definen la estructura de datos utilizadas en toda la aplicación

// 👤 TIPOS RELACIONADOS CON USUARIOS
export interface User {
  _id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'coordinador';
  isActive: boolean;
  phone?: string;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
}

// 🔐 TIPOS DE AUTENTICACIÓN
export interface LoginCredentials {
  email: string;  // Puede ser email o username
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  data?: {
    user: User;
    token: string;
    expiresIn: string;
  };
}

// 📁 TIPOS DE CATEGORÍAS
export interface Category {
  _id: string;
  name: string;
  description?: string;
  slug: string;
  isActive: boolean;
  icon?: string;
  color?: string;
  sortOrder: number;
  createdBy: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
  productCount?: number;
}

// 📂 TIPOS DE SUBCATEGORÍAS
export interface Subcategory {
  _id: string;
  name: string;
  description?: string;
  slug: string;
  category: string | Category;
  isActive: boolean;
  icon?: string;
  color?: string;
  sortOrder: number;
  createdBy: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
  productCount?: number;
}

// 📦 TIPOS DE PRODUCTOS
export interface Product {
  _id: string;
  name: string;
  description: string;
  shortDescription: string;
  slug: string;
  sku: string;
  category: string | Category;
  subcategory: string | Subcategory;
  price: number;
  comparePrice?: number;
  cost?: number;
  stock: {
    quantity: number;
    minStock: number;
    maxStock?: number;
    trackStock: boolean;
  };
  isActive: boolean;
  isFeatured: boolean;
  tags?: string[];
  images?: string[];
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  seoTitle?: string;
  seoDescription?: string;
  createdBy: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 🔄 TIPOS DE RESPUESTA DE API
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// 📊 TIPOS DE ESTADÍSTICAS
export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  adminUsers: number;
  coordinadorUsers: number;
}

export interface CategoryStats {
  totalCategories: number;
  activeCategories: number;
  categoriesWithProducts: number;
}

export interface ProductStats {
  totalProducts: number;
  activeProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
}

// 🎨 TIPOS DE FORMULARIOS
export interface CategoryForm {
  name: string;
  description: string;
  icon?: string;
  color?: string;
}

export interface SubcategoryForm {
  name: string;
  description: string;
  category: string;
  icon?: string;
  color?: string;
}

export interface ProductForm {
  name: string;
  description: string;
  shortDescription: string;
  sku: string;
  category: string;
  subcategory: string;
  price: number;
  comparePrice?: number;
  cost?: number;
  quantity: number;
  minStock: number;
  maxStock?: number;
  trackStock: boolean;
  isFeatured: boolean;
  tags?: string[];
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
}

// 🚨 TIPOS DE ERROR
export interface AppError {
  message: string;
  code?: string;
  statusCode?: number;
  details?: any;
}

// 📝 TIPOS DE NAVEGACIÓN
export interface NavigationParams {
  // Parámetros de navegación entre pantallas
  categoryId?: string;
  subcategoryId?: string;
  productId?: string;
  userId?: string;
}

// 🔍 TIPOS DE FILTROS Y BÚSQUEDA
export interface SearchFilters {
  query?: string;
  category?: string;
  subcategory?: string;
  role?: 'admin' | 'coordinador';
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

// 🎭 TIPOS DE COMPONENTES
export interface PickerItem {
  label: string;
  value: string;
}

export interface ActionSheetOption {
  title: string;
  onPress: () => void;
  destructive?: boolean;
}

// 🎯 TIPOS DE PERMISOS
export interface Permissions {
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canManageUsers: boolean;
}

// 📱 TIPOS DE CONFIGURACIÓN
export interface AppConfig {
  apiBaseUrl: string;
  apiTimeout: number;
  enableLogging: boolean;
  version: string;
}
