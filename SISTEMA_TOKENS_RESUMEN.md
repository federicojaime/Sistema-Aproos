# Sistema de Tokens de Validación de Prestaciones - APROOS

## Resumen de la Implementación

Sistema completo para gestionar el consumo de prestaciones aprobadas mediante tokens temporales de validación.

---

## ✅ Características Implementadas

### 1. **Base de Datos**

#### Tablas Creadas:
- `sist_tokens_prestaciones` - Almacena tokens generados por pacientes
- `sist_historial_consumo_prestaciones` - Registro de cada consumo realizado
- `sist_notificaciones_prestaciones` - Cola de notificaciones por email

#### Campos Agregados a `sist_solicitudes_prestaciones`:
- `cantidad_consumida INT` - Prestaciones ya consumidas
- `fecha_primer_consumo DATETIME` - Fecha del primer consumo
- `fecha_ultimo_consumo DATETIME` - Fecha del último consumo

#### Scripts SQL:
- ✅ `backend/migrations/add_tokens_prestaciones_v5.sql` - Migración completa (EJECUTADO)

---

### 2. **Backend API**

#### Controlador: `tokenPrestacionController.js`

**Endpoints creados:**

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/tokens-prestaciones/mis-prestaciones` | Lista prestaciones aprobadas del paciente |
| POST | `/api/tokens-prestaciones/generar` | Genera token temporal (30 min) |
| POST | `/api/tokens-prestaciones/validar` | Proveedor valida token y consume prestación |
| GET | `/api/tokens-prestaciones/historial/:id` | Historial de tokens de una prestación |
| DELETE | `/api/tokens-prestaciones/:id` | Cancela un token activo |

#### Flujo de Tokens:

```
1. Paciente ve sus prestaciones aprobadas disponibles
2. Paciente genera token de 6 caracteres (válido 30 min)
3. Paciente comparte el código con el proveedor
4. Proveedor ingresa el código en el sistema
5. Sistema valida token y marca prestación como consumida
6. Se envían notificaciones automáticas
```

---

### 3. **Sistema de Notificaciones por Email**

#### Servicio: `emailNotificationService.js`

**Características:**
- Procesamiento automático cada 5 minutos
- Cola de notificaciones pendientes
- Reintentos automáticos (hasta 3 intentos)
- HTML profesional con diseño responsivo
- Soporte para múltiples tipos de notificación

**Tipos de Notificación:**
- `APROBACION` - Cuando se aprueba una prestación
- `TOKEN_GENERADO` - Cuando el paciente genera un token
- `TOKEN_USADO` - Cuando se consume la prestación
- `TOKEN_EXPIRADO` - Cuando expira un token sin usar

**Configuración en `.env`:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tu_email@gmail.com
SMTP_PASS=tu_password_app
```

---

### 4. **Frontend - React**

#### Vista del Paciente: `MisPrestaciones.jsx`

**Ruta:** `/mis-prestaciones`

**Funcionalidades:**
- ✅ Lista de prestaciones aprobadas con cantidades disponibles
- ✅ Botón "Generar Token" (deshabilitado si ya hay uno activo)
- ✅ Modal con código del token en grande
- ✅ Código QR para escanear
- ✅ Botón copiar al portapapeles
- ✅ Información de expiración (30 minutos)
- ✅ Contador de prestaciones autorizadas/consumidas/disponibles
- ✅ Indicador de tokens activos

#### Vista del Proveedor: `ValidarToken.jsx`

**Ruta:** `/validar-token`

**Funcionalidades:**
- ✅ Formulario para ingresar código del token
- ✅ Validación en tiempo real
- ✅ Resultado detallado del consumo
- ✅ Información del paciente (nombre, DNI)
- ✅ Detalles de la prestación consumida
- ✅ Contador de consumidas vs restantes
- ✅ Campo opcional para observaciones

---

## 🔧 Modificaciones Realizadas

### Archivos del Backend:

1. **`backend/migrations/add_tokens_prestaciones_v5.sql`**
   - Script SQL completo con tablas, vistas y procedimientos

2. **`backend/src/controllers/tokenPrestacionController.js`** (NUEVO)
   - Lógica completa de generación y validación de tokens

3. **`backend/src/routes/tokenPrestacion.routes.js`** (NUEVO)
   - Definición de rutas API

4. **`backend/src/services/emailNotificationService.js`** (NUEVO)
   - Servicio de procesamiento de notificaciones

5. **`backend/src/controllers/solicitudSAIDController.js`** (MODIFICADO)
   - Agregado: Creación de notificaciones al aprobar prestaciones

6. **`backend/src/app.js`** (MODIFICADO)
   - Agregado: Registro de rutas de tokens

7. **`backend/src/server.js`** (MODIFICADO)
   - Agregado: Inicio del servicio de notificaciones

8. **`backend/.env.example`** (MODIFICADO)
   - Agregadas variables SMTP

### Archivos del Frontend:

1. **`frontend/src/pages/MisPrestaciones.jsx`** (NUEVO)
   - Vista completa para pacientes

2. **`frontend/src/pages/ValidarToken.jsx`** (NUEVO)
   - Vista completa para proveedores

3. **`frontend/src/App.jsx`** (MODIFICADO)
   - Agregadas rutas: `/mis-prestaciones` y `/validar-token`

4. **`frontend/src/layouts/MainLayout.jsx`** (MODIFICADO)
   - Agregados menús en sidebar con íconos

---

## 📊 Flujo Completo del Sistema

```mermaid
graph TD
    A[Auditor Aprueba Prestación] -->|Crea notificación| B[Cola de Notificaciones]
    B -->|Procesa cada 5 min| C[Servicio Email]
    C -->|Envía email| D[Paciente recibe notificación]

    D -->|Accede al sistema| E[Mis Prestaciones]
    E -->|Genera Token| F[Token de 6 caracteres]
    F -->|Válido 30 min| G[Paciente comparte con proveedor]

    G -->|Ingresa código| H[Proveedor Valida Token]
    H -->|Token válido| I[Marca como consumido]
    I -->|Actualiza BD| J[Incrementa cantidad_consumida]
    I -->|Crea notificación| K[Email de confirmación]
```

---

## 🚀 Cómo Usar el Sistema

### Para Configurar:

1. **Configurar SMTP en `.env`:**
   ```bash
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=tu_email@gmail.com
   SMTP_PASS=tu_password_de_aplicacion
   ```

2. **Ejecutar migración SQL:**
   - Abrir `backend/migrations/add_tokens_prestaciones_v5.sql` en phpMyAdmin
   - Ejecutar el script completo

3. **Reiniciar el servidor:**
   ```bash
   cd backend
   npm run dev
   ```

### Para Pacientes:

1. Acceder a "Mis Prestaciones" en el menú lateral
2. Ver lista de prestaciones aprobadas disponibles
3. Click en "Generar Token" cuando esté listo para usar el servicio
4. Copiar el código de 6 caracteres o mostrar QR
5. Compartir el código con el proveedor

### Para Proveedores:

1. Acceder a "Validar Token" en el menú lateral
2. Solicitar al paciente el código del token
3. Ingresar el código en el formulario
4. Opcionalmente agregar observaciones
5. Click en "Validar Token"
6. Ver confirmación con detalles del consumo

---

## 🔐 Seguridad

- ✅ Tokens únicos de 6 caracteres alfanuméricos
- ✅ Validez limitada a 30 minutos
- ✅ Solo un token activo por prestación
- ✅ Validación de cantidad disponible
- ✅ Registro completo en historial
- ✅ Autenticación JWT en todas las rutas

---

## 📝 Próximos Pasos Opcionales

- [ ] Implementar escaneo de código QR desde la app móvil
- [ ] Agregar dashboard de estadísticas de consumo
- [ ] Notificaciones push/SMS además de email
- [ ] Exportar reportes de consumo por período
- [ ] Agregar firma digital del proveedor

---

## 🐛 Troubleshooting

### Los emails no se envían:

1. Verificar configuración SMTP en `.env`
2. Para Gmail: Usar "Contraseña de aplicación" (no la contraseña normal)
3. Revisar logs del servidor: Buscar `📧` en la consola
4. Verificar tabla `sist_notificaciones_prestaciones`:
   ```sql
   SELECT * FROM sist_notificaciones_prestaciones
   WHERE enviado = FALSE
   ORDER BY fecha_creacion DESC;
   ```

### Token no válida:

- Verificar que el token no haya expirado (30 min)
- Verificar que no esté ya usado
- Verificar que haya cantidad disponible
- El código es case-insensitive pero sin espacios

### No aparece el menú:

- Verificar permisos del usuario
- Limpiar cache del navegador
- Verificar que el frontend esté actualizado

---

## 📞 Soporte

Sistema desarrollado por **Alta Luna**
APROOS © 2025

---

**✅ SISTEMA COMPLETAMENTE FUNCIONAL**
