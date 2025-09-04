# 📱 Mobile Inventory Management System

> **Sistema de Gestión de Inventario Móvil con Control de Acceso Basado en Roles**

[![React Native](https://img.shields.io/badge/React%20Native-0.72-blue.svg)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.1-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-green.svg)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-3.x-blue.svg)](https://sqlite.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 📋 Descripción

Sistema completo de gestión de inventario desarrollado en React Native con backend Express.js. Implementa autenticación JWT, control de acceso basado en roles y operaciones CRUD completas para gestión de usuarios, categorías, subcategorías y productos.

### ✨ Características Principales

- 🔐 **Autenticación JWT** con roles diferenciados
- 👥 **Control de Acceso**: Administrador y Coordinador
- 📦 **CRUD Completo**: Usuarios, Categorías, Subcategorías, Productos
- 📱 **Interfaz Móvil Responsiva** con navegación intuitiva
- 🎨 **Sistema de Diseño Unificado** con colores y tipografía consistentes
- 🔄 **Sincronización en Tiempo Real** con el backend
- 🧪 **Sistema de Pruebas Integrado** con interfaz web

## 🏗️ Arquitectura del Sistema

```
📁 Mobile Inventory System
├── 🖥️ Backend (Express.js + SQLite)
│   ├── Controllers (API Logic)
│   ├── Models (Data Layer)
│   ├── Routes (API Endpoints)
│   ├── Middlewares (Auth & Validation)
│   └── Utils (JWT & Helpers)
│
└── 📱 Frontend (React Native + TypeScript)
    ├── Screens (UI Components)
    ├── Navigation (Route Management)
    ├── Contexts (State Management)
    ├── Services (API Integration)
    ├── Styles (Design System)
    └── Types (TypeScript Definitions)
```

## 🚀 Instalación y Configuración

### Prerrequisitos

- **Node.js** >= 20.19.4
- **npm** o **yarn**
- **Expo CLI** (para desarrollo móvil)
- **Git**

### 📥 Clonar el Repositorio

\`\`\`bash
git clone https://github.com/SoliDeoGloria123/Moe.git
cd Moe
\`\`\`

### 🖥️ Configuración del Backend

\`\`\`bash
# Navegar al directorio del backend
cd Backend

# Instalar dependencias
npm install

# Inicializar la base de datos con datos de prueba
npm run seed

# Iniciar el servidor de desarrollo
npm start
# El servidor estará disponible en http://localhost:5000
\`\`\`

### 📱 Configuración del Frontend

\`\`\`bash
# Navegar al directorio del frontend
cd Frontend

# Instalar dependencias
npm install

# Iniciar la aplicación con Expo
npx expo start

# Escanear el código QR con Expo Go para probar en dispositivo móvil
\`\`\`

## 👥 Usuarios de Prueba

| Rol | Usuario | Contraseña | Permisos |
|-----|---------|-----------|----------|
| **Administrador** | \`admin\` | \`admin123\` | Acceso completo a todas las funcionalidades |
| **Coordinador** | \`coordinador\` | \`coord123\` | Gestión de categorías, subcategorías y productos |

## 📊 Funcionalidades por Rol

### 🔑 Administrador
- ✅ Gestión completa de usuarios
- ✅ Creación, edición y eliminación de categorías
- ✅ Gestión de subcategorías
- ✅ Control total de productos
- ✅ Acceso a estadísticas completas
- ✅ Configuración del sistema

### 👨‍💼 Coordinador
- ❌ Sin acceso a gestión de usuarios
- ✅ Gestión de categorías (limitada)
- ✅ Control de subcategorías
- ✅ Gestión de productos
- ✅ Estadísticas de inventario
- ❌ Sin acceso a configuración avanzada

## 🛠️ Stack Tecnológico

### Backend
- **Framework**: Express.js 4.x
- **Base de Datos**: SQLite 3.x
- **Autenticación**: JSON Web Tokens (JWT)
- **Encriptación**: bcrypt
- **Middleware**: CORS, Express Validator

### Frontend
- **Framework**: React Native 0.72
- **Lenguaje**: TypeScript 5.1
- **Navegación**: React Navigation 6.x
- **Estado Global**: React Context API
- **Iconografía**: Expo Vector Icons
- **Herramientas**: Expo SDK 49

## 📝 API Endpoints

### 🔐 Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar usuario (solo admin)
- `GET /api/auth/me` - Obtener información del usuario actual

### 👥 Usuarios (Solo Admin)
- `GET /api/users` - Listar usuarios
- `POST /api/users` - Crear usuario
- `PUT /api/users/:id` - Actualizar usuario
- `DELETE /api/users/:id` - Eliminar usuario

### 📁 Categorías
- `GET /api/categories` - Listar categorías
- `POST /api/categories` - Crear categoría
- `PUT /api/categories/:id` - Actualizar categoría
- `DELETE /api/categories/:id` - Eliminar categoría

### 📂 Subcategorías
- `GET /api/subcategories` - Listar subcategorías
- `POST /api/subcategories` - Crear subcategoría
- `PUT /api/subcategories/:id` - Actualizar subcategoría
- `DELETE /api/subcategories/:id` - Eliminar subcategoría

### 📦 Productos
- `GET /api/products` - Listar productos
- `POST /api/products` - Crear producto
- `PUT /api/products/:id` - Actualizar producto
- `DELETE /api/products/:id` - Eliminar producto

## 🧪 Sistema de Pruebas

El proyecto incluye un sistema de pruebas web interactivo:

1. Abrir \`Frontend/test-system.html\` en un navegador
2. Seleccionar rol de usuario (Admin/Coordinador)
3. Probar todas las funcionalidades de la API
4. Validar respuestas y permisos

## 📱 Capturas de Pantalla

### 🏠 Dashboard Principal
- Estadísticas en tiempo real
- Acciones rápidas contextuales
- Información del sistema

### 🔐 Sistema de Login
- Validación de credenciales
- Manejo de errores
- Redirección automática

### 📊 Gestión de Datos
- Interfaces CRUD intuitivas
- Validación de formularios
- Confirmación de acciones

## 🤝 Contribuir

1. **Fork** el proyecto
2. Crear una **rama** para tu feature (\`git checkout -b feature/AmazingFeature\`)
3. **Commit** tus cambios (\`git commit -m 'Add some AmazingFeature'\`)
4. **Push** a la rama (\`git push origin feature/AmazingFeature\`)
5. Abrir un **Pull Request**

## 📜 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo \`LICENSE\` para más detalles.

## 👨‍💻 Desarrollador

**Desarrollado por:** GitHub Copilot  
**Proyecto Académico:** Sistema de Gestión de Inventario Móvil  
**Año:** 2025

## 📞 Soporte

Si tienes problemas o preguntas:

1. Revisa la [documentación técnica](INFORME_FINAL_COMPLETO.md)
2. Consulta los [errores resueltos](ERRORES_RESUELTOS.md)
3. Abre un **issue** en GitHub

---

⭐ **¡Si este proyecto te ayudó, no olvides darle una estrella!** ⭐
