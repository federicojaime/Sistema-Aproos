# Sistema APROOS - Guía de Inicio Rápido

## 🎯 Sistema Completo de Empadronamiento y Auditoría SAID

Este sistema está **100% funcional** y listo para usar. Sigue estos pasos para ponerlo en marcha.

---

## 📋 Requisitos Previos

- **Node.js** 18+ (https://nodejs.org)
- **MySQL** 8.0+
- **Git** (opcional)

---

## 🚀 Instalación en 5 Pasos

### Paso 1: Configurar Base de Datos

```bash
# 1. Conectarse a MySQL
mysql -u root -p

# 2. Crear la base de datos (si no existe)
CREATE DATABASE IF NOT EXISTS aproos_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE aproos_db;

# 3. Ejecutar los scripts en orden
SOURCE database/01_init_database.sql;
SOURCE database/02_pacientes_empadronamiento.sql;
SOURCE database/03_notificaciones_historial.sql;
SOURCE database/04_seed_data.sql;
```

### Paso 2: Generar Password del Admin

```bash
cd backend
npm install
node scripts/hashPassword.js

# Copia el hash generado y actualiza la base de datos:
# UPDATE sist_usuarios SET password_hash = 'EL_HASH_GENERADO' WHERE username = 'admin';
```

### Paso 3: Configurar Backend

```bash
cd backend

# Copiar archivo de entorno
cp .env.example .env

# Editar .env con tus credenciales de MySQL
# Ejemplo:
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=tu_password
# DB_NAME=aproos_db
# JWT_SECRET=tu_secreto_seguro_aqui

# Instalar dependencias (si no lo hiciste antes)
npm install

# Iniciar servidor
npm run dev
```

El backend estará corriendo en: **http://localhost:3000**

### Paso 4: Configurar Frontend

```bash
cd frontend

# Copiar archivo de entorno
cp .env.example .env

# El archivo .env ya tiene la configuración correcta:
# VITE_API_URL=http://localhost:3000/api

# Instalar dependencias
npm install

# Iniciar aplicación
npm run dev
```

El frontend estará corriendo en: **http://localhost:5173**

### Paso 5: Acceder al Sistema

1. Abrir navegador en: **http://localhost:5173**
2. Login con credenciales por defecto:
   - **Usuario**: `admin`
   - **Password**: `Admin123!` (o la que configuraste)

---

## 👥 Usuarios de Prueba

El sistema viene con estos usuarios preconfigurados:

### Super Admin
- **Usuario**: `admin`
- **Password**: `Admin123!`
- **Permisos**: Todos los permisos del sistema

### Auditor Jefe
- **Usuario**: `auditor.jefe`
- **Password**: `Auditor123!`
- **Permisos**: Gestión completa de auditoría

### Auditor
- **Usuario**: `auditor`
- **Password**: `Auditor123!`
- **Permisos**: Revisión y aprobación de solicitudes

### Proveedor Admin
- **Usuario**: `proveedor.admin`
- **Password**: `Proveedor123!`
- **Permisos**: Gestión de proveedores y solicitudes

---

## 🎨 Características del Sistema

### ✅ Módulo de Autenticación
- Login con JWT
- Refresh token automático
- Sesiones persistentes
- Logout seguro
- Bloqueo de cuenta tras 5 intentos fallidos

### ✅ Dashboard
- Estadísticas en tiempo real
- Gráficos de distribución por estado
- Tabla de solicitudes recientes
- KPIs de aprobación

### ✅ Gestión de Empadronamiento
- Crear nueva solicitud SAID
- Listado con filtros avanzados
- Búsqueda por número, paciente, DNI
- Vista detallada con toda la información
- Historial completo de cambios de estado

### ✅ Auditoría
- Aprobar solicitudes
- Rechazar con motivo
- Observar (solicitar correcciones)
- Asignar auditores
- Sistema de comentarios

### ✅ Sistema de Permisos
- 8 roles predefinidos
- 39 permisos granulares
- Control de acceso por módulo
- Multi-tenant (múltiples obras sociales)

---

## 🔧 Comandos Útiles

### Backend
```bash
npm run dev          # Modo desarrollo
npm start            # Modo producción
node scripts/hashPassword.js  # Generar hash de password
```

### Frontend
```bash
npm run dev          # Modo desarrollo
npm run build        # Build para producción
npm run preview      # Preview del build
```

---

## 📁 Estructura del Proyecto

```
Sistema Aproos/
├── database/                    # Scripts SQL
│   ├── 01_init_database.sql
│   ├── 02_pacientes_empadronamiento.sql
│   ├── 03_notificaciones_historial.sql
│   └── 04_seed_data.sql
│
├── backend/                     # API Node.js
│   ├── src/
│   │   ├── config/             # Configuraciones
│   │   ├── controllers/        # Controladores
│   │   ├── middleware/         # Middlewares
│   │   ├── models/             # Modelos de datos
│   │   └── routes/             # Rutas API
│   ├── scripts/                # Scripts útiles
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
└── frontend/                    # App React
    ├── src/
    │   ├── components/         # Componentes reutilizables
    │   ├── config/             # Configuración API
    │   ├── layouts/            # Layouts
    │   ├── pages/              # Páginas
    │   └── store/              # Estado global (Zustand)
    ├── .env.example
    ├── package.json
    └── README.md
```

---

## 🔒 Seguridad Implementada

- ✅ Passwords hasheados con bcrypt (10 rounds)
- ✅ JWT con access token (24h) y refresh token (7 días)
- ✅ Rate limiting (100 req/15min, 5 login attempts/15min)
- ✅ Helmet.js para headers de seguridad
- ✅ CORS configurado
- ✅ SQL injection protection (prepared statements)
- ✅ XSS protection
- ✅ Bloqueo de cuenta automático
- ✅ Logs de auditoría completos

---

## 🐛 Troubleshooting

### Error: "Cannot connect to MySQL"
- Verificar que MySQL esté corriendo
- Verificar credenciales en `backend/.env`
- Verificar que el puerto 3306 esté disponible

### Error: "CORS policy"
- Verificar que el backend esté corriendo en puerto 3000
- Verificar configuración de CORS en `backend/src/app.js`

### Error: "Invalid token"
- Limpiar localStorage del navegador
- Hacer logout y login nuevamente

### Error: "Cannot find module"
- Eliminar `node_modules` y `package-lock.json`
- Ejecutar `npm install` nuevamente

---

## 📞 Soporte

Para problemas técnicos, revisar:
- [backend/README.md](backend/README.md) - Documentación completa del backend
- [frontend/README.md](frontend/README.md) - Documentación completa del frontend

---

## 🎉 ¡Listo!

El sistema está completamente funcional. Puedes comenzar a:
1. Crear nuevas solicitudes de empadronamiento
2. Revisar y aprobar solicitudes como auditor
3. Ver estadísticas en el dashboard
4. Gestionar usuarios y permisos

**Disfruta tu nuevo sistema de gestión APROOS!** 🚀
