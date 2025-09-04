// 🧭 TIPOS DE NAVEGACIÓN
// Define los parámetros que pueden ser pasados entre pantallas

// Navegación principal de la aplicación
export type RootStackParamList = {
  Login: undefined;
  Loading: undefined;
  Main: undefined; // Cambié MainTabs por Main
};

// Navegación de las pestañas principales
export type MainTabParamList = {
  Home: undefined;
  Users: undefined;
  Categories: undefined;
  Subcategories: undefined;
  Products: undefined;
  Profile: undefined;
};

// Unión de todos los tipos para navegación global
export type NavigationParamList = RootStackParamList & MainTabParamList;
