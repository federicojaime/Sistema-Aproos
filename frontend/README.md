# Frontend - Sistema de Auditoría APROOS

Aplicación web moderna para el sistema de empadronamiento y auditoría SAID de APROOS.

## Tecnologías

- **React 18** - Biblioteca de UI
- **Vite** - Build tool ultra-rápido
- **Ant Design 5** - Componentes UI empresariales
- **Tailwind CSS** - Utilidades CSS
- **Zustand** - Gestión de estado
- **Axios** - Cliente HTTP
- **React Router v6** - Enrutamiento

## Instalación

### 1. Instalar dependencias

```bash
cd frontend
npm install
```

### 2. Configurar variables de entorno

Copiar `.env.example` a `.env`:

```bash
cp .env.example .env
```

Editar `.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

### 3. Iniciar desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## Estructura del Proyecto

```
frontend/
├── src/
│   ├── components/          # Componentes reutilizables
│   │   ├── PrivateRoute.jsx # Rutas protegidas
│   │   └── PublicRoute.jsx  # Rutas públicas
│   │
│   ├── config/              # Configuraciones
│   │   └── api.js           # Configuración de Axios
│   │
│   ├── layouts/             # Layouts principales
│   │   └── MainLayout.jsx   # Layout con sidebar
│   │
│   ├── pages/               # Páginas
│   │   ├── Login.jsx        # Login
│   │   ├── Dashboard.jsx    # Dashboard principal
│   │   ├── Empadronamiento.jsx  # Listado
│   │   ├── EmpadronamientoDetalle.jsx # Detalle
│   │   ├── EmpadronamientoNuevo.jsx   # Crear nuevo
│   │   └── NotFound.jsx     # 404
│   │
│   ├── store/               # Estado global (Zustand)
│   │   └── useAuthStore.js  # Store de autenticación
│   │
│   ├── App.jsx              # Componente raíz
│   ├── main.jsx             # Punto de entrada
│   └── index.css            # Estilos globales
│
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## Características Implementadas

### ✅ Autenticación
- Login con JWT
- Refresh token automático
- Rutas protegidas
- Logout
- Persistencia de sesión

### ✅ Dashboard
- Estadísticas en tiempo real
- Gráficos de distribución
- Solicitudes recientes
- Tasa de aprobación

### ✅ Gestión de Empadronamiento
- Listado con filtros avanzados
- Búsqueda por múltiples campos
- Filtro por estado
- Paginación
- Vista detallada
- Crear nueva solicitud
- Historial de estados

### ✅ Auditoría
- Aprobar solicitudes
- Rechazar con motivo
- Observar (solicitar correcciones)
- Asignar auditores
- Comentarios

### ✅ UI/UX
- Diseño profesional con Ant Design
- Responsive (mobile, tablet, desktop)
- Sidebar colapsable
- Notificaciones
- Estados de carga
- Manejo de errores
- Temas consistentes

## Rutas de la Aplicación

### Públicas
- `/login` - Inicio de sesión

### Privadas (requieren autenticación)
- `/dashboard` - Dashboard principal
- `/empadronamiento` - Listado de solicitudes
- `/empadronamiento/nuevo` - Crear solicitud
- `/empadronamiento/:id` - Detalle de solicitud
- `*` - Página 404

## Sistema de Permisos

El frontend verifica permisos usando el store de autenticación:

```javascript
import useAuthStore from '../store/useAuthStore';

const hasPermission = useAuthStore((state) => state.hasPermission);

// Verificar permiso
if (hasPermission('SOLICITUD_CREATE')) {
  // Mostrar botón crear
}

// Verificar rol
const hasRole = useAuthStore((state) => state.hasRole);
if (hasRole('AUDITOR')) {
  // Mostrar acciones de auditor
}
```

## Componentes Principales

### MainLayout

Layout principal con:
- Sidebar con menú de navegación
- Header con usuario y notificaciones
- Área de contenido
- Footer

### Dashboard

Dashboard con:
- 4 tarjetas de estadísticas principales
- Distribución por estado
- Resumen con KPIs
- Tabla de solicitudes recientes

### Empadronamiento (Listado)

Tabla avanzada con:
- Búsqueda en tiempo real
- Filtros por estado
- Columnas ordenables
- Paginación configurable
- Botón de actualizar
- Botón crear nueva solicitud

### EmpadronamientoDetalle

Vista detallada con:
- Datos del paciente
- Información del CUD
- Proveedor solicitante
- Observaciones
- Historial de estados
- Acciones de auditoría (aprobar/rechazar/observar)

### EmpadronamientoNuevo

Formulario de creación con:
- Validaciones
- DatePicker para fechas
- TextArea para observaciones
- Manejo de errores

## Estado Global (Zustand)

### useAuthStore

Store de autenticación que maneja:

```javascript
{
  user: null,              // Usuario autenticado
  accessToken: null,       // JWT access token
  refreshToken: null,      // JWT refresh token
  isAuthenticated: false,  // Estado de autenticación
  loading: false,          // Estado de carga
  error: null,             // Errores

  // Métodos
  login(credentials),      // Iniciar sesión
  logout(),                // Cerrar sesión
  fetchUser(),             // Obtener datos del usuario
  hasPermission(permission), // Verificar permiso
  hasRole(role),           // Verificar rol
  hasAnyRole(roles),       // Verificar múltiples roles
}
```

## API Client (Axios)

Configuración de Axios con:
- Base URL configurable
- Interceptor para agregar JWT en headers
- Interceptor para refresh token automático
- Manejo de errores 401
- Redirección automática al login

Servicios disponibles:

```javascript
import { authService, empadronamientoService } from '../config/api';

// Auth
await authService.login(credentials);
await authService.logout();
await authService.me();

// Empadronamiento
await empadronamientoService.getAll(params);
await empadronamientoService.getById(id);
await empadronamientoService.create(data);
await empadronamientoService.aprobar(id);
await empadronamientoService.rechazar(id, motivo);
await empadronamientoService.observar(id, observaciones);
```

## Temas y Estilos

### Ant Design Theme

```javascript
{
  token: {
    colorPrimary: '#1890ff',  // Azul principal
    borderRadius: 6,
    colorBgContainer: '#ffffff',
  }
}
```

### Tailwind CSS

Configurado con:
- Preflight desactivado (no conflicto con Ant Design)
- Paleta de colores personalizados
- Utilidades personalizadas

## Build para Producción

```bash
npm run build
```

Los archivos optimizados se generarán en `dist/`

## Preview de Producción

```bash
npm run preview
```

## Tips de Desarrollo

### Hot Module Replacement (HMR)

Vite incluye HMR automático. Los cambios se reflejan instantáneamente sin recargar la página.

### Mensajes de Error

Usar siempre `message` de Ant Design:

```javascript
import { message } from 'antd';

// Success
message.success('Operación exitosa');

// Error
message.error('Error al procesar');

// Warning
message.warning('Advertencia');

// Info
message.info('Información');
```

### Loading States

Siempre mostrar estados de carga:

```javascript
const [loading, setLoading] = useState(false);

// En la función async
setLoading(true);
try {
  await api.call();
} finally {
  setLoading(false);
}

// En el componente
<Button loading={loading}>Guardar</Button>
```

### Formateo de Fechas

Usar dayjs (incluido con Ant Design):

```javascript
import dayjs from 'dayjs';

// Formatear
dayjs(fecha).format('DD/MM/YYYY');

// Comparar
dayjs(fecha1).isAfter(fecha2);
```

## Variables de Entorno

Variables disponibles:

- `VITE_API_URL` - URL del backend API

Acceso en el código:

```javascript
import.meta.env.VITE_API_URL
```

## Troubleshooting

### Error de CORS

Asegurarse de que el backend tenga CORS configurado correctamente:

```javascript
// Backend
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
```

### Token expirado

El interceptor de Axios maneja automáticamente el refresh. Si falla, redirige al login.

### Componente no se actualiza

Verificar que estés usando el store correctamente:

```javascript
// ❌ Incorrecto
const store = useAuthStore();
const user = store.user;

// ✅ Correcto
const user = useAuthStore((state) => state.user);
```

## Próximas Mejoras

- [ ] Búsqueda de pacientes con autocompletado
- [ ] Upload de documentos
- [ ] Chat en tiempo real (websockets)
- [ ] Notificaciones push
- [ ] Exportar a PDF/Excel
- [ ] Gráficos avanzados (Charts.js)
- [ ] Modo oscuro
- [ ] PWA (Progressive Web App)
- [ ] Tests con Vitest

## Licencia

ISC
