-- ============================================
-- DATOS INICIALES DEL SISTEMA
-- Prefijo: sist_ para tablas nuevas
-- ============================================

-- ============================================
-- 1. ROLES DEL SISTEMA
-- ============================================
INSERT INTO `sist_roles` (`nombre`, `descripcion`, `nivel_acceso`, `activo`) VALUES
('SUPER_ADMIN', 'Super Administrador del sistema - Acceso total', 10, 1),
('ADMIN', 'Administrador de Obra Social - Gestión completa de su obra social', 9, 1),
('AUDITOR_JEFE', 'Auditor Jefe - Supervisión de auditores y aprobación de casos complejos', 8, 1),
('AUDITOR_SENIOR', 'Auditor Senior - Revisión y aprobación de solicitudes complejas', 7, 1),
('AUDITOR', 'Auditor - Revisión y aprobación de solicitudes estándar', 6, 1),
('PROVEEDOR_ADMIN', 'Administrador de Proveedor - Gestión de usuarios del proveedor', 5, 1),
('PROVEEDOR', 'Proveedor - Carga de solicitudes y consulta de estados', 4, 1),
('CONSULTA', 'Usuario de consulta - Solo lectura', 2, 1);

-- ============================================
-- 2. PERMISOS DEL SISTEMA
-- ============================================

-- Permisos de Usuarios
INSERT INTO `sist_permisos` (`codigo`, `nombre`, `descripcion`, `modulo`, `activo`) VALUES
('USUARIO_CREATE', 'Crear usuarios', 'Permite crear nuevos usuarios en el sistema', 'USUARIOS', 1),
('USUARIO_READ', 'Ver usuarios', 'Permite ver la información de usuarios', 'USUARIOS', 1),
('USUARIO_UPDATE', 'Modificar usuarios', 'Permite modificar datos de usuarios', 'USUARIOS', 1),
('USUARIO_DELETE', 'Eliminar usuarios', 'Permite eliminar usuarios del sistema', 'USUARIOS', 1),
('USUARIO_ASSIGN_ROLES', 'Asignar roles', 'Permite asignar roles a usuarios', 'USUARIOS', 1),

-- Permisos de Pacientes
('PACIENTE_CREATE', 'Crear pacientes', 'Permite registrar nuevos pacientes', 'PACIENTES', 1),
('PACIENTE_READ', 'Ver pacientes', 'Permite ver información de pacientes', 'PACIENTES', 1),
('PACIENTE_UPDATE', 'Modificar pacientes', 'Permite modificar datos de pacientes', 'PACIENTES', 1),
('PACIENTE_DELETE', 'Eliminar pacientes', 'Permite eliminar pacientes', 'PACIENTES', 1),
('PACIENTE_SEARCH', 'Buscar pacientes', 'Permite buscar pacientes en el sistema', 'PACIENTES', 1),

-- Permisos de Proveedores
('PROVEEDOR_CREATE', 'Crear proveedores', 'Permite registrar nuevos proveedores', 'PROVEEDORES', 1),
('PROVEEDOR_READ', 'Ver proveedores', 'Permite ver información de proveedores', 'PROVEEDORES', 1),
('PROVEEDOR_UPDATE', 'Modificar proveedores', 'Permite modificar datos de proveedores', 'PROVEEDORES', 1),
('PROVEEDOR_DELETE', 'Eliminar proveedores', 'Permite eliminar proveedores', 'PROVEEDORES', 1),
('PROVEEDOR_HABILITAR', 'Habilitar/Deshabilitar proveedores', 'Permite cambiar el estado de habilitación de proveedores', 'PROVEEDORES', 1),

-- Permisos de Solicitudes/Empadronamiento
('SOLICITUD_CREATE', 'Crear solicitudes', 'Permite crear nuevas solicitudes de empadronamiento', 'SOLICITUDES', 1),
('SOLICITUD_READ', 'Ver solicitudes', 'Permite ver solicitudes', 'SOLICITUDES', 1),
('SOLICITUD_READ_ALL', 'Ver todas las solicitudes', 'Permite ver todas las solicitudes del sistema', 'SOLICITUDES', 1),
('SOLICITUD_READ_OWN', 'Ver solicitudes propias', 'Permite ver solo las solicitudes creadas por el usuario', 'SOLICITUDES', 1),
('SOLICITUD_UPDATE', 'Modificar solicitudes', 'Permite modificar solicitudes en estado borrador', 'SOLICITUDES', 1),
('SOLICITUD_DELETE', 'Eliminar solicitudes', 'Permite eliminar solicitudes en borrador', 'SOLICITUDES', 1),
('SOLICITUD_SUBMIT', 'Enviar solicitudes', 'Permite enviar solicitudes a auditoría', 'SOLICITUDES', 1),
('SOLICITUD_CANCEL', 'Cancelar solicitudes', 'Permite cancelar solicitudes enviadas', 'SOLICITUDES', 1),

-- Permisos de Auditoría
('AUDITORIA_ASIGNAR', 'Asignar solicitudes', 'Permite asignar solicitudes a auditores', 'AUDITORIA', 1),
('AUDITORIA_REVISAR', 'Revisar solicitudes', 'Permite revisar solicitudes asignadas', 'AUDITORIA', 1),
('AUDITORIA_APROBAR', 'Aprobar solicitudes', 'Permite aprobar solicitudes', 'AUDITORIA', 1),
('AUDITORIA_RECHAZAR', 'Rechazar solicitudes', 'Permite rechazar solicitudes', 'AUDITORIA', 1),
('AUDITORIA_OBSERVAR', 'Observar solicitudes', 'Permite marcar solicitudes como observadas', 'AUDITORIA', 1),
('AUDITORIA_COMENTAR', 'Comentar solicitudes', 'Permite agregar comentarios internos', 'AUDITORIA', 1),
('AUDITORIA_VER_TODAS', 'Ver todas las auditorías', 'Permite ver todas las solicitudes en auditoría', 'AUDITORIA', 1),

-- Permisos de Documentos
('DOCUMENTO_UPLOAD', 'Subir documentos', 'Permite subir documentos adjuntos', 'DOCUMENTOS', 1),
('DOCUMENTO_VIEW', 'Ver documentos', 'Permite visualizar documentos adjuntos', 'DOCUMENTOS', 1),
('DOCUMENTO_DELETE', 'Eliminar documentos', 'Permite eliminar documentos adjuntos', 'DOCUMENTOS', 1),
('DOCUMENTO_DOWNLOAD', 'Descargar documentos', 'Permite descargar documentos adjuntos', 'DOCUMENTOS', 1),

-- Permisos de Notificaciones
('NOTIFICACION_SEND', 'Enviar notificaciones', 'Permite enviar notificaciones manuales', 'NOTIFICACIONES', 1),
('NOTIFICACION_READ', 'Ver notificaciones', 'Permite ver notificaciones', 'NOTIFICACIONES', 1),
('NOTIFICACION_CONFIG', 'Configurar notificaciones', 'Permite configurar plantillas de notificaciones', 'NOTIFICACIONES', 1),

-- Permisos de Reportes
('REPORTE_GENERAL', 'Ver reportes generales', 'Permite ver reportes estadísticos generales', 'REPORTES', 1),
('REPORTE_DETALLADO', 'Ver reportes detallados', 'Permite ver reportes detallados con datos sensibles', 'REPORTES', 1),
('REPORTE_EXPORT', 'Exportar reportes', 'Permite exportar reportes a Excel/PDF', 'REPORTES', 1),

-- Permisos de Configuración
('CONFIG_OBRA_SOCIAL', 'Configurar obra social', 'Permite modificar configuración de la obra social', 'CONFIGURACION', 1),
('CONFIG_SISTEMA', 'Configurar sistema', 'Permite modificar configuración global del sistema', 'CONFIGURACION', 1),
('CONFIG_PERMISOS', 'Gestionar permisos', 'Permite modificar roles y permisos', 'CONFIGURACION', 1);

-- ============================================
-- 3. ASIGNACIÓN DE PERMISOS A ROLES
-- ============================================

-- SUPER_ADMIN: Todos los permisos
INSERT INTO `sist_rol_permisos` (`id_rol`, `id_permiso`)
SELECT 1, `id_permiso` FROM `sist_permisos` WHERE `activo` = 1;

-- ADMIN: Todos excepto configuración de sistema
INSERT INTO `sist_rol_permisos` (`id_rol`, `id_permiso`)
SELECT 2, `id_permiso` FROM `sist_permisos`
WHERE `activo` = 1 AND `codigo` NOT IN ('CONFIG_SISTEMA', 'CONFIG_PERMISOS');

-- AUDITOR_JEFE: Permisos completos de auditoría y lectura
INSERT INTO `sist_rol_permisos` (`id_rol`, `id_permiso`)
SELECT 3, `id_permiso` FROM `sist_permisos`
WHERE `activo` = 1 AND `codigo` IN (
  'PACIENTE_READ', 'PACIENTE_SEARCH',
  'PROVEEDOR_READ',
  'SOLICITUD_READ', 'SOLICITUD_READ_ALL',
  'AUDITORIA_ASIGNAR', 'AUDITORIA_REVISAR', 'AUDITORIA_APROBAR',
  'AUDITORIA_RECHAZAR', 'AUDITORIA_OBSERVAR', 'AUDITORIA_COMENTAR', 'AUDITORIA_VER_TODAS',
  'DOCUMENTO_VIEW', 'DOCUMENTO_DOWNLOAD',
  'NOTIFICACION_SEND', 'NOTIFICACION_READ',
  'REPORTE_GENERAL', 'REPORTE_DETALLADO', 'REPORTE_EXPORT'
);

-- AUDITOR_SENIOR: Permisos de auditoría completos
INSERT INTO `sist_rol_permisos` (`id_rol`, `id_permiso`)
SELECT 4, `id_permiso` FROM `sist_permisos`
WHERE `activo` = 1 AND `codigo` IN (
  'PACIENTE_READ', 'PACIENTE_SEARCH',
  'PROVEEDOR_READ',
  'SOLICITUD_READ', 'SOLICITUD_READ_ALL',
  'AUDITORIA_REVISAR', 'AUDITORIA_APROBAR', 'AUDITORIA_RECHAZAR',
  'AUDITORIA_OBSERVAR', 'AUDITORIA_COMENTAR', 'AUDITORIA_VER_TODAS',
  'DOCUMENTO_VIEW', 'DOCUMENTO_DOWNLOAD',
  'NOTIFICACION_SEND', 'NOTIFICACION_READ',
  'REPORTE_GENERAL', 'REPORTE_DETALLADO'
);

-- AUDITOR: Permisos básicos de auditoría
INSERT INTO `sist_rol_permisos` (`id_rol`, `id_permiso`)
SELECT 5, `id_permiso` FROM `sist_permisos`
WHERE `activo` = 1 AND `codigo` IN (
  'PACIENTE_READ', 'PACIENTE_SEARCH',
  'PROVEEDOR_READ',
  'SOLICITUD_READ', 'SOLICITUD_READ_ALL',
  'AUDITORIA_REVISAR', 'AUDITORIA_APROBAR', 'AUDITORIA_RECHAZAR',
  'AUDITORIA_OBSERVAR', 'AUDITORIA_COMENTAR',
  'DOCUMENTO_VIEW', 'DOCUMENTO_DOWNLOAD',
  'NOTIFICACION_READ',
  'REPORTE_GENERAL'
);

-- PROVEEDOR_ADMIN: Gestión de proveedores y solicitudes
INSERT INTO `sist_rol_permisos` (`id_rol`, `id_permiso`)
SELECT 6, `id_permiso` FROM `sist_permisos`
WHERE `activo` = 1 AND `codigo` IN (
  'USUARIO_CREATE', 'USUARIO_READ', 'USUARIO_UPDATE',
  'PACIENTE_CREATE', 'PACIENTE_READ', 'PACIENTE_UPDATE', 'PACIENTE_SEARCH',
  'PROVEEDOR_READ', 'PROVEEDOR_UPDATE',
  'SOLICITUD_CREATE', 'SOLICITUD_READ', 'SOLICITUD_READ_OWN',
  'SOLICITUD_UPDATE', 'SOLICITUD_DELETE', 'SOLICITUD_SUBMIT', 'SOLICITUD_CANCEL',
  'DOCUMENTO_UPLOAD', 'DOCUMENTO_VIEW', 'DOCUMENTO_DELETE', 'DOCUMENTO_DOWNLOAD',
  'NOTIFICACION_READ',
  'REPORTE_GENERAL'
);

-- PROVEEDOR: Operaciones básicas
INSERT INTO `sist_rol_permisos` (`id_rol`, `id_permiso`)
SELECT 7, `id_permiso` FROM `sist_permisos`
WHERE `activo` = 1 AND `codigo` IN (
  'PACIENTE_CREATE', 'PACIENTE_READ', 'PACIENTE_UPDATE', 'PACIENTE_SEARCH',
  'SOLICITUD_CREATE', 'SOLICITUD_READ', 'SOLICITUD_READ_OWN',
  'SOLICITUD_UPDATE', 'SOLICITUD_DELETE', 'SOLICITUD_SUBMIT',
  'DOCUMENTO_UPLOAD', 'DOCUMENTO_VIEW', 'DOCUMENTO_DOWNLOAD',
  'NOTIFICACION_READ'
);

-- CONSULTA: Solo lectura
INSERT INTO `sist_rol_permisos` (`id_rol`, `id_permiso`)
SELECT 8, `id_permiso` FROM `sist_permisos`
WHERE `activo` = 1 AND `codigo` IN (
  'PACIENTE_READ', 'PACIENTE_SEARCH',
  'PROVEEDOR_READ',
  'SOLICITUD_READ',
  'DOCUMENTO_VIEW',
  'NOTIFICACION_READ'
);

-- ============================================
-- 4. USUARIO ADMIN INICIAL
-- Nota: Se debe obtener el ID de APROOS de rec_obrasoc
-- ============================================
-- Password por defecto: Admin123!
-- Este password debe ser cambiado en el primer login y hasheado con bcrypt
INSERT INTO `sist_usuarios` (
  `id_obra_social`,
  `username`,
  `email`,
  `password_hash`,
  `nombre`,
  `apellido`,
  `activo`,
  `email_verificado`
)
SELECT
  id,
  'admin',
  'admin@aproos.com',
  '$2b$10$YourHashedPasswordHere', -- Debe ser reemplazado por el hash real en el backend
  'Administrador',
  'Sistema',
  1,
  1
FROM `rec_obrasoc`
WHERE `sigla` = 'APROOS'
LIMIT 1;

-- Asignar rol SUPER_ADMIN al usuario admin
INSERT INTO `sist_usuario_roles` (`id_usuario`, `id_rol`)
SELECT id_usuario, 1
FROM `sist_usuarios`
WHERE `username` = 'admin'
LIMIT 1;

-- ============================================
-- 5. PLANTILLAS DE NOTIFICACIONES INICIALES
-- ============================================

INSERT INTO `sist_plantillas_notificaciones` (
  `id_obra_social`,
  `codigo`,
  `nombre`,
  `tipo_notificacion`,
  `asunto_email`,
  `cuerpo_email`,
  `cuerpo_sms`,
  `variables_disponibles`,
  `activo`
)
SELECT
  id AS id_obra_social,
  'SOLICITUD_ENVIADA',
  'Solicitud Enviada',
  'SOLICITUD_ENVIADA',
  'Solicitud de Empadronamiento Recibida - {numero_solicitud}',
  'Estimado/a {paciente_nombre},\n\nHemos recibido su solicitud de empadronamiento N° {numero_solicitud}.\n\nLa misma será revisada por nuestro equipo de auditoría en un plazo de {dias_revision} días hábiles.\n\nGracias por su confianza.\n\nSaludos,\nEquipo APROOS',
  'APROOS: Su solicitud {numero_solicitud} fue recibida. Será revisada en {dias_revision} días.',
  JSON_ARRAY('paciente_nombre', 'numero_solicitud', 'dias_revision', 'fecha_envio'),
  1
FROM `rec_obrasoc`
WHERE `sigla` = 'APROOS'

UNION ALL

SELECT
  id AS id_obra_social,
  'SOLICITUD_APROBADA',
  'Solicitud Aprobada',
  'SOLICITUD_APROBADA',
  'Solicitud Aprobada - {numero_solicitud}',
  'Estimado/a {paciente_nombre},\n\nNos complace informarle que su solicitud de empadronamiento N° {numero_solicitud} ha sido APROBADA.\n\nPuede comunicarse con su proveedor {proveedor_nombre} para coordinar el inicio de las prestaciones.\n\nFecha de aprobación: {fecha_aprobacion}\n\nSaludos,\nEquipo APROOS',
  'APROOS: Su solicitud {numero_solicitud} fue APROBADA. Contacte a su proveedor.',
  JSON_ARRAY('paciente_nombre', 'numero_solicitud', 'proveedor_nombre', 'fecha_aprobacion'),
  1
FROM `rec_obrasoc`
WHERE `sigla` = 'APROOS'

UNION ALL

SELECT
  id AS id_obra_social,
  'SOLICITUD_RECHAZADA',
  'Solicitud Rechazada',
  'SOLICITUD_RECHAZADA',
  'Solicitud Rechazada - {numero_solicitud}',
  'Estimado/a {paciente_nombre},\n\nLamentamos informarle que su solicitud de empadronamiento N° {numero_solicitud} ha sido RECHAZADA.\n\nMotivo: {motivo_rechazo}\n\nPara más información, puede comunicarse con nuestro centro de atención.\n\nSaludos,\nEquipo APROOS',
  'APROOS: Su solicitud {numero_solicitud} fue rechazada. Consulte su email para más información.',
  JSON_ARRAY('paciente_nombre', 'numero_solicitud', 'motivo_rechazo'),
  1
FROM `rec_obrasoc`
WHERE `sigla` = 'APROOS'

UNION ALL

SELECT
  id AS id_obra_social,
  'SOLICITUD_OBSERVADA',
  'Solicitud con Observaciones',
  'SOLICITUD_OBSERVADA',
  'Solicitud con Observaciones - {numero_solicitud}',
  'Estimado/a {proveedor_nombre},\n\nLa solicitud N° {numero_solicitud} del paciente {paciente_nombre} presenta observaciones que deben ser corregidas:\n\n{observaciones}\n\nPor favor, realice las correcciones necesarias a la brevedad.\n\nSaludos,\nEquipo de Auditoría APROOS',
  'APROOS: Solicitud {numero_solicitud} requiere correcciones. Revise su email.',
  JSON_ARRAY('proveedor_nombre', 'paciente_nombre', 'numero_solicitud', 'observaciones'),
  1
FROM `rec_obrasoc`
WHERE `sigla` = 'APROOS';

COMMIT;
