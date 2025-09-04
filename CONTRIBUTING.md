# Guía de Contribución

¡Gracias por tu interés en contribuir al Sistema de Gestión de Inventario Móvil! 🎉

## 🤝 Cómo Contribuir

### 1. Fork del Proyecto
```bash
# Hacer fork del repositorio desde GitHub
# Clonar tu fork localmente
git clone https://github.com/TU-USUARIO/Moe.git
cd Moe
```

### 2. Configurar el Entorno de Desarrollo

#### Backend
```bash
cd Backend
npm install
npm run seed  # Inicializar base de datos
npm start     # Servidor en puerto 5000
```

#### Frontend
```bash
cd Frontend
npm install
npx expo start  # Iniciar aplicación móvil
```

### 3. Crear una Rama para tu Feature
```bash
git checkout -b feature/nombre-de-tu-feature
# o
git checkout -b fix/nombre-del-bug
```

### 4. Hacer tus Cambios

#### Estándares de Código
- **TypeScript**: Usar tipos explícitos
- **Naming**: camelCase para variables, PascalCase para componentes
- **Comentarios**: Documentar funciones complejas
- **ESLint**: Seguir las reglas configuradas

#### Estructura de Commits
```
tipo(alcance): descripción breve

Descripción más detallada si es necesario

- Cambio específico 1
- Cambio específico 2
```

**Tipos de commit:**
- `feat`: Nueva funcionalidad
- `fix`: Corrección de bugs
- `docs`: Documentación
- `style`: Cambios de formato
- `refactor`: Refactorización
- `test`: Pruebas
- `chore`: Mantenimiento

### 5. Testing
- Probar tu código con el sistema de pruebas incluido
- Verificar que no se rompan funcionalidades existentes
- Usar `test-system.html` para pruebas de API

### 6. Enviar tu Contribución
```bash
git add .
git commit -m "feat(productos): agregar validación de stock"
git push origin feature/nombre-de-tu-feature
```

### 7. Crear Pull Request
- Ir a GitHub y crear un Pull Request
- Describir claramente los cambios realizados
- Mencionar issues relacionados si aplica

## 🐛 Reportar Bugs

### Antes de Reportar
1. Verificar que el bug no esté ya reportado
2. Intentar reproducir el bug
3. Revisar la documentación

### Template para Bug Reports
```
**Descripción del Bug:**
Descripción clara y concisa del problema

**Pasos para Reproducir:**
1. Ir a '...'
2. Hacer clic en '...'
3. Scroll hacia abajo a '...'
4. Ver error

**Comportamiento Esperado:**
Lo que esperabas que pasara

**Capturas de Pantalla:**
Si aplica, agregar capturas

**Información del Entorno:**
- OS: [ej. Windows 11]
- Node.js: [ej. 20.11.1]
- React Native: [ej. 0.72]
- Dispositivo: [ej. iPhone 13, Android Emulator]
```

## 💡 Sugerir Mejoras

### Template para Feature Requests
```
**¿Tu feature request está relacionada con un problema?**
Descripción clara del problema. Ej. "Me frustra cuando [...]"

**Describe la solución que te gustaría**
Descripción clara y concisa de lo que quieres que pase.

**Describe alternativas que hayas considerado**
Descripción de soluciones o features alternativas.

**Contexto adicional**
Cualquier otra información sobre el feature request.
```

## 📋 Áreas de Contribución

### 🔧 Backend
- Optimización de consultas SQL
- Nuevos endpoints de API
- Middleware de seguridad
- Tests automatizados

### 📱 Frontend
- Nuevas pantallas/componentes
- Mejoras de UX/UI
- Optimización de rendimiento
- Accesibilidad

### 📚 Documentación
- Ejemplos de uso
- Tutoriales
- Comentarios en código
- README translations

### 🧪 Testing
- Unit tests
- Integration tests
- E2E tests
- Manual testing

## ⚡ Development Tips

### Herramientas Útiles
- **Backend**: Postman para testing de API
- **Frontend**: React Native Debugger
- **Database**: SQLite Browser
- **Git**: GitKraken o SourceTree

### Debugging
```bash
# Backend logging
console.log('Debug info:', data)

# Frontend debugging
console.log('React Native Debug:', data)
```

### Hot Reload
- Backend: `npm run dev` (si está configurado)
- Frontend: Expo hot reload automático

## 🏆 Reconocimiento

Los contribuidores serán reconocidos en:
- README.md contributors section
- Release notes
- GitHub contributors page

## 📞 Contacto

¿Tienes preguntas? Abre un issue o contacta:
- GitHub Issues: Para bugs y features
- Discussions: Para preguntas generales

¡Gracias por contribuir! 🙌
