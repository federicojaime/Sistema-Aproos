# Base de Datos - Sistema de Auditoría APROOS

Sistema de empadronamiento y auditoría SAID integrado con el sistema de recetas existente.

## Características Principales

- **Integración con sistema existente**: Reutiliza tablas `rec_paciente` y `rec_obrasoc`
- **Prefijo consistente**: Todas las tablas nuevas usan prefijo `sist_`
- **Multi-obra social**: Preparado para trabajar con múltiples obras sociales
- **Sistema de roles y permisos**: Control granular de accesos
- **Usuarios diferenciados**: Auditores y Proveedores con permisos específicos
- **Empadronamiento SAID completo**: Formulario según especificaciones del documento
- **Notificaciones automáticas**: Email, SMS y WhatsApp
- **Trazabilidad completa**: Auditoría de todas las acciones
- **Historial de estados**: Seguimiento completo de solicitudes

## Estructura de Archivos

```
database/
├── 01_init_database.sql           # Estructura base: usuarios, roles, proveedores, auditores
├── 02_pacientes_empadronamiento.sql # Formulario de empadronamiento SAID
├── 03_notificaciones_historial.sql  # Sistema de notificaciones y trazabilidad
├── 04_seed_data.sql               # Datos iniciales (roles, permisos)
└── README.md                      # Este archivo
```

## Tablas del Sistema

### Tablas Existentes (Reutilizadas)
- `rec_paciente` - Pacientes/afiliados
- `rec_obrasoc` - Obras sociales

### Tablas Nuevas (Prefijo `sist_`)

**Sistema de Usuarios:**
- `sist_usuarios` - Usuarios del sistema (auditores y proveedores)
- `sist_roles` - Roles del sistema
- `sist_permisos` - Permisos granulares
- `sist_rol_permisos` - Relación roles-permisos
- `sist_usuario_roles` - Relación usuarios-roles
- `sist_proveedores` - Información adicional de proveedores
- `sist_auditores` - Información adicional de auditores
- `sist_sesiones` - Control de sesiones activas
- `sist_auditoria_acciones` - Log de acciones del sistema

**Empadronamiento SAID:**
- `sist_paciente_familiar_responsable` - Familiares responsables
- `sist_empadronamiento_said` - Solicitudes de empadronamiento
- `sist_empadronamiento_prestador_institucional` - Prestadores DII
- `sist_empadronamiento_prestador_individual` - Prestadores DIS
- `sist_empadronamiento_prestador_transporte` - Prestadores TRD (transporte)
- `sist_empadronamiento_prestacion` - Prestaciones solicitadas
- `sist_empadronamiento_transporte_detalle` - Detalles de recorridos
- `sist_empadronamiento_documentos` - Archivos adjuntos

**Notificaciones y Trazabilidad:**
- `sist_notificaciones` - Notificaciones a usuarios y pacientes
- `sist_empadronamiento_historial_estados` - Historial de cambios de estado
- `sist_comentarios_empadronamiento` - Comentarios entre proveedores y auditores
- `sist_configuracion_notificaciones` - Preferencias de notificaciones por usuario
- `sist_plantillas_notificaciones` - Plantillas configurables

## Instalación

### Opción 1: Archivos Individuales (Recomendado)

```bash
# Ejecutar scripts en orden en tu base de datos existente
mysql -u root -p nombre_base_datos < 01_init_database.sql
mysql -u root -p nombre_base_datos < 02_pacientes_empadronamiento.sql
mysql -u root -p nombre_base_datos < 03_notificaciones_historial.sql
mysql -u root -p nombre_base_datos < 04_seed_data.sql
```

### Opción 2: phpMyAdmin

1. Abrir tu base de datos existente
2. Importar cada archivo SQL en orden (01, 02, 03, 04)

### IMPORTANTE: Antes de Instalar

Asegúrate de que tu base de datos existente tenga:
- Tabla `rec_paciente` con los campos necesarios
- Tabla `rec_obrasoc` con al menos una obra social con sigla 'APROOS'

Si no existe APROOS en `rec_obrasoc`, créala primero:
```sql
INSERT INTO `rec_obrasoc` (`sigla`, `descripcion`, `estado`, `plan`) VALUES
('APROOS', 'APROOS - Obra Social', 1, 0);
```

## Usuario Inicial

Después de la instalación, se crea un usuario administrador:

- **Usuario**: `admin`
- **Email**: `admin@aproos.com`
- **Password**: Debe ser hasheado con bcrypt antes de usar

**IMPORTANTE**: El campo `password_hash` tiene un placeholder. Antes de usar el sistema, reemplázalo con un hash bcrypt real:

```javascript
// En Node.js
const bcrypt = require('bcrypt');
const hash = await bcrypt.hash('Admin123!', 10);
console.log(hash); // Usar este valor en la BD
```

## Roles del Sistema

| Rol | Descripción | Nivel de Acceso |
|-----|-------------|-----------------|
| **SUPER_ADMIN** | Super administrador - Acceso total | 10 |
| **ADMIN** | Administrador de obra social | 9 |
| **AUDITOR_JEFE** | Jefe de auditores - Supervisión | 8 |
| **AUDITOR_SENIOR** | Auditor senior - Casos complejos | 7 |
| **AUDITOR** | Auditor estándar | 6 |
| **PROVEEDOR_ADMIN** | Administrador de proveedor | 5 |
| **PROVEEDOR** | Proveedor - Carga de solicitudes | 4 |
| **CONSULTA** | Usuario de solo lectura | 2 |

## Flujo de Trabajo

### 1. Proveedor:
1. Inicia sesión en el sistema
2. Busca o registra un paciente en `rec_paciente`
3. Crea solicitud de empadronamiento (estado: BORRADOR)
4. Completa formulario SAID con datos del paciente y prestadores
5. Carga prestaciones solicitadas (DII, DIS, TRD)
6. Adjunta documentación requerida
7. Envía la solicitud (estado: ENVIADO)

### 2. Sistema Automático:
1. Genera notificación al paciente
2. Asigna solicitud a un auditor disponible
3. Cambia estado a EN_REVISION
4. Notifica al auditor asignado

### 3. Auditor:
1. Recibe notificación de nueva solicitud
2. Revisa documentación y datos
3. Puede:
   - **Observar**: Solicita correcciones (estado: OBSERVADO)
   - **Aprobar**: Autoriza la solicitud (estado: APROBADO)
   - **Rechazar**: Deniega la solicitud (estado: RECHAZADO)
4. Agrega comentarios y observaciones

### 4. Sistema Automático (Resolución):
1. Genera notificaciones a:
   - Paciente (email/SMS)
   - Proveedor (sistema/email)
2. Registra cambio en historial de estados
3. Actualiza timestamps de la solicitud

## Formulario de Empadronamiento SAID

El formulario incluye todos los campos del documento oficial:

### Datos del Afiliado (de `rec_paciente`):
- Apellido y nombre
- Número de afiliado
- DNI y fecha de nacimiento
- Domicilio completo
- Teléfonos de contacto

### Datos de Familiar Responsable:
- Nombre completo y vínculo
- Domicilio y contacto
- Email

### Certificado Único de Discapacidad:
- Número de CUD
- Fecha de vencimiento
- Orientación prestacional

### Prestadores (3 tipos):

**1. DII - Prestador Institucional:**
- Razón social, CUIT
- Dirección y responsable
- Fecha de inicio de prestación

**2. DIS - Prestador Individual:**
- Datos del profesional
- Dirección de atención
- Contacto

**3. TRD - Transporte:**
- Datos del prestador
- Vencimiento RUGEPRESA
- Cantidad de vehículos
- Detalles de recorridos (domicilios, horarios, km)

### Prestaciones:
- Descripción y código
- Mes de inicio
- Frecuencia mensual
- Estado de autorización

### Documentación Adjunta:
- CUD (Certificado Único de Discapacidad)
- Indicación integral de tratamiento
- Resumen de historia clínica
- Acta acuerdo (integración escolar)
- Formulario FPS
- Formulario FIM

## Módulos de Permisos

El sistema cuenta con 6 módulos principales:

1. **USUARIOS**: Gestión de usuarios y roles
2. **PACIENTES**: Gestión de pacientes/afiliados
3. **PROVEEDORES**: Alta y gestión de proveedores
4. **SOLICITUDES**: Empadronamiento y prestaciones
5. **AUDITORIA**: Revisión y aprobación de solicitudes
6. **DOCUMENTOS**: Carga y gestión de archivos
7. **NOTIFICACIONES**: Envío y configuración
8. **REPORTES**: Estadísticas y exportación
9. **CONFIGURACION**: Configuración del sistema

## Notificaciones Automáticas

El sistema envía notificaciones automáticas en los siguientes eventos:

- Solicitud enviada
- Solicitud asignada a auditor
- Solicitud en revisión
- Solicitud observada (requiere correcciones)
- Solicitud aprobada
- Solicitud rechazada

Cada notificación puede enviarse por:
- Email
- SMS
- WhatsApp
- Sistema (notificación interna)

## Integridad Referencial

Todas las tablas nuevas (`sist_*`) están correctamente relacionadas con las tablas existentes:

```
rec_obrasoc (id)
  └─> sist_usuarios (id_obra_social)
      ├─> sist_proveedores (id_usuario)
      └─> sist_auditores (id_usuario)

rec_paciente (id)
  └─> sist_empadronamiento_said (id_paciente)
      ├─> sist_empadronamiento_prestador_institucional
      ├─> sist_empadronamiento_prestador_individual
      ├─> sist_empadronamiento_prestador_transporte
      ├─> sist_empadronamiento_prestacion
      ├─> sist_empadronamiento_documentos
      └─> sist_empadronamiento_historial_estados
```

## Consideraciones de Seguridad

1. **Passwords**: Siempre hashear con bcrypt (salt rounds >= 10)
2. **Tokens JWT**: Con expiración adecuada
3. **Sesiones**: Limitar tiempo de vida
4. **Permisos**: Validar en backend en cada request
5. **SQL Injection**: Usar prepared statements
6. **XSS**: Sanitizar inputs
7. **Archivos**: Validar tipo y tamaño de uploads

## Backups Recomendados

```bash
# Backup completo
mysqldump -u root -p nombre_base_datos > backup_$(date +%Y%m%d).sql

# Backup solo tablas del sistema de auditoría
mysqldump -u root -p nombre_base_datos sist_* > backup_sist_$(date +%Y%m%d).sql
```

## Próximos Pasos

1. Configurar backend Node.js con Express
2. Implementar autenticación JWT
3. Crear endpoints REST API
4. Configurar upload de archivos (multer)
5. Integrar servicio de emails (nodemailer)
6. Configurar servicio SMS (Twilio, etc)
7. Desarrollar frontend React + Vite + Tailwind

## Soporte Técnico

Para dudas o problemas:
- Verificar que APROOS existe en `rec_obrasoc`
- Revisar foreign key constraints
- Validar charset utf8mb4_unicode_ci
- Revisar logs de MySQL

## Changelog

### v1.0.0 (2025-10-29)
- Integración con sistema existente
- Prefijo `sist_` para todas las tablas nuevas
- Reutilización de `rec_paciente` y `rec_obrasoc`
- Sistema completo de roles y permisos
- Formulario SAID completo con 3 tipos de prestadores
- Sistema de notificaciones multi-canal
- Trazabilidad y auditoría completa
