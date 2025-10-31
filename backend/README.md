# Backend API - Sistema de Auditoría APROOS

API REST para el sistema de empadronamiento y auditoría SAID de APROOS.

## Tecnologías

- **Node.js** v18+
- **Express.js** - Framework web
- **MySQL2** - Driver MySQL
- **JWT** - Autenticación
- **Bcrypt** - Hashing de passwords
- **Express Validator** - Validación de datos

## Instalación

### 1. Instalar dependencias

```bash
cd backend
npm install
```

### 2. Configurar variables de entorno

Copiar `.env.example` a `.env` y configurar:

```bash
cp .env.example .env
```

Editar `.env` con tus credenciales:

```env
# Base de datos
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=tu_base_datos

# JWT
JWT_SECRET=cambia_esto_por_algo_seguro_en_produccion
JWT_EXPIRES_IN=24h

# Otros...
```

### 3. Configurar base de datos

Asegúrate de que:
- MySQL esté corriendo
- La base de datos existe y tiene las tablas instaladas (ver `database/README.md`)
- Existe APROOS en `rec_obrasoc`

### 4. Hashear password del admin

El usuario admin necesita un password hasheado. Ejecutar:

```bash
npm run hash-password
```

O especificar un password custom:

```bash
node scripts/hashPassword.js MiPasswordSeguro123
```

Copiar el hash generado y ejecutar en MySQL:

```sql
UPDATE sist_usuarios SET password_hash = 'el_hash_generado' WHERE username = 'admin';
```

### 5. Iniciar servidor

**Desarrollo** (con nodemon):
```bash
npm run dev
```

**Producción**:
```bash
npm start
```

El servidor iniciará en `http://localhost:3000`

## Estructura del Proyecto

```
backend/
├── src/
│   ├── config/              # Configuraciones
│   │   ├── database.js      # Conexión MySQL
│   │   └── jwt.js           # Configuración JWT
│   │
│   ├── models/              # Modelos de datos
│   │   ├── Usuario.js       # Modelo de usuarios
│   │   └── Empadronamiento.js # Modelo de solicitudes
│   │
│   ├── controllers/         # Controladores
│   │   ├── authController.js
│   │   └── empadronamientoController.js
│   │
│   ├── routes/              # Rutas
│   │   ├── auth.routes.js
│   │   └── empadronamiento.routes.js
│   │
│   ├── middleware/          # Middlewares
│   │   ├── auth.js          # Autenticación JWT
│   │   ├── permissions.js   # Verificación de permisos
│   │   ├── validator.js     # Validaciones
│   │   └── errorHandler.js  # Manejo de errores
│   │
│   ├── app.js               # Configuración de Express
│   └── server.js            # Punto de entrada
│
├── scripts/                 # Scripts de utilidad
│   └── hashPassword.js      # Generar hash de password
│
├── .env.example            # Ejemplo de variables de entorno
├── .gitignore
├── package.json
└── README.md
```

## Endpoints API

### Autenticación

#### POST /api/auth/login
Login de usuario

**Request:**
```json
{
  "username": "admin",
  "password": "Admin123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "user": {
      "id": 1,
      "username": "admin",
      "email": "admin@aproos.com",
      "nombre": "Administrador",
      "apellido": "Sistema",
      "roles": ["SUPER_ADMIN"],
      "permissions": ["USUARIO_CREATE", "USUARIO_READ", ...]
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
    }
  }
}
```

#### POST /api/auth/refresh
Renovar access token

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### POST /api/auth/logout
Cerrar sesión (requiere autenticación)

**Headers:**
```
Authorization: Bearer {accessToken}
```

#### GET /api/auth/me
Obtener información del usuario autenticado

**Headers:**
```
Authorization: Bearer {accessToken}
```

### Empadronamiento

#### GET /api/empadronamiento
Obtener todas las solicitudes (con filtros)

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Query params:**
- `estado`: Filtrar por estado
- `search`: Búsqueda por número, paciente, DNI
- `limit`: Límite de resultados
- `misAsignadas`: true (solo para auditores)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id_empadronamiento": 1,
      "numero_solicitud": "SAID-2025-000001",
      "estado": "EN_REVISION",
      "paciente_nombre": "Juan",
      "paciente_apellido": "Pérez",
      "fecha_envio": "2025-10-29T10:00:00Z",
      ...
    }
  ],
  "total": 1
}
```

#### GET /api/empadronamiento/:id
Obtener una solicitud específica

#### POST /api/empadronamiento
Crear nueva solicitud

**Request:**
```json
{
  "id_paciente": 123,
  "cud_numero": "12345678",
  "cud_fecha_vencimiento": "2026-12-31",
  "orientacion_prestacional": "Terapia ocupacional",
  "observaciones": "Observaciones generales"
}
```

#### PUT /api/empadronamiento/:id/estado
Actualizar estado de solicitud

**Request:**
```json
{
  "estado": "ENVIADO",
  "comentario": "Enviado a auditoría"
}
```

#### PUT /api/empadronamiento/:id/asignar-auditor
Asignar auditor (requiere permiso AUDITORIA_ASIGNAR)

**Request:**
```json
{
  "id_auditor": 5
}
```

#### PUT /api/empadronamiento/:id/aprobar
Aprobar solicitud (requiere permiso AUDITORIA_APROBAR)

#### PUT /api/empadronamiento/:id/rechazar
Rechazar solicitud (requiere permiso AUDITORIA_RECHAZAR)

**Request:**
```json
{
  "motivo": "Documentación incompleta"
}
```

#### PUT /api/empadronamiento/:id/observar
Observar solicitud (requiere permiso AUDITORIA_OBSERVAR)

**Request:**
```json
{
  "observaciones": "Falta adjuntar CUD actualizado"
}
```

#### GET /api/empadronamiento/estadisticas
Obtener estadísticas de solicitudes

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 150,
    "borrador": 5,
    "enviado": 10,
    "en_revision": 25,
    "observado": 8,
    "aprobado": 95,
    "rechazado": 7
  }
}
```

## Autenticación y Permisos

### Autenticación JWT

Todas las rutas (excepto login y refresh) requieren autenticación mediante JWT Bearer Token:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

### Sistema de Permisos

El backend verifica permisos granulares antes de ejecutar acciones:

**Módulos de permisos:**
- `USUARIOS` - Gestión de usuarios
- `PACIENTES` - Gestión de pacientes
- `PROVEEDORES` - Gestión de proveedores
- `SOLICITUDES` - Empadronamiento
- `AUDITORIA` - Revisión y aprobación
- `DOCUMENTOS` - Archivos adjuntos
- `NOTIFICACIONES` - Notificaciones
- `REPORTES` - Estadísticas
- `CONFIGURACION` - Configuración del sistema

**Roles predefinidos:**
- `SUPER_ADMIN` - Acceso total
- `ADMIN` - Administrador de obra social
- `AUDITOR_JEFE` - Supervisor de auditores
- `AUDITOR_SENIOR` - Auditor senior
- `AUDITOR` - Auditor estándar
- `PROVEEDOR_ADMIN` - Administrador de proveedor
- `PROVEEDOR` - Proveedor
- `CONSULTA` - Solo lectura

## Seguridad

### Implementaciones de seguridad:

1. **Helmet** - Headers HTTP seguros
2. **CORS** - Control de orígenes
3. **Rate Limiting** - Prevención de fuerza bruta
   - 100 requests/15min por IP (general)
   - 5 intentos/15min para login
4. **Bcrypt** - Hashing de passwords (10 rounds)
5. **JWT** - Tokens con expiración
6. **Bloqueo de cuenta** - Después de 5 intentos fallidos (30 min)
7. **Prepared Statements** - Prevención de SQL injection
8. **Validación de inputs** - Express Validator

## Manejo de Errores

El backend maneja errores de forma centralizada:

**Respuesta de error estándar:**
```json
{
  "success": false,
  "message": "Descripción del error",
  "error": "Detalles adicionales (solo en development)"
}
```

**Códigos de estado HTTP:**
- `200` - OK
- `201` - Created
- `400` - Bad Request (validación)
- `401` - Unauthorized (autenticación)
- `403` - Forbidden (permisos)
- `404` - Not Found
- `409` - Conflict (duplicados)
- `429` - Too Many Requests (rate limit)
- `500` - Internal Server Error

## Testing

**Health check:**
```bash
curl http://localhost:3000/health
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin123!"}'
```

**Con token:**
```bash
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer {tu_token}"
```

## Próximos Pasos

1. ✅ Sistema de autenticación
2. ✅ Gestión de empadronamiento
3. ⏳ Controller de pacientes
4. ⏳ Controller de usuarios
5. ⏳ Upload de documentos (multer)
6. ⏳ Servicio de notificaciones (email/SMS)
7. ⏳ Websockets para notificaciones en tiempo real
8. ⏳ Tests unitarios e integración

## Troubleshooting

### Error de conexión a MySQL

```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Solución:** Verificar que MySQL esté corriendo y las credenciales en `.env` sean correctas.

### Token expirado

```
{"success":false,"message":"Token inválido o expirado"}
```

**Solución:** Usar el endpoint `/api/auth/refresh` con el refresh token.

### Permisos insuficientes

```
{"success":false,"message":"No tienes permisos suficientes..."}
```

**Solución:** Verificar que el usuario tenga el rol/permiso necesario en la base de datos.

## Licencia

ISC
