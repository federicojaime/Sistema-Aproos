-- ============================================
-- SISTEMA DE NOTIFICACIONES Y TRAZABILIDAD
-- Prefijo: sist_
-- ============================================

--
-- Tabla: sist_notificaciones
-- Descripción: Notificaciones a pacientes, proveedores y auditores
--
CREATE TABLE `sist_notificaciones` (
  `id_notificacion` INT(11) NOT NULL AUTO_INCREMENT,
  `id_obra_social` INT(11) NOT NULL COMMENT 'FK a rec_obrasoc',
  `id_empadronamiento` INT(11) DEFAULT NULL COMMENT 'Relacionado con una solicitud específica',

  -- Destinatario
  `tipo_destinatario` ENUM('PACIENTE', 'PROVEEDOR', 'AUDITOR', 'SISTEMA') NOT NULL,
  `id_usuario_destinatario` INT(11) DEFAULT NULL COMMENT 'Si es usuario del sistema',
  `destinatario_nombre` VARCHAR(255) DEFAULT NULL,
  `destinatario_email` VARCHAR(255) DEFAULT NULL,
  `destinatario_telefono` VARCHAR(50) DEFAULT NULL,

  -- Tipo y contenido
  `tipo_notificacion` ENUM(
    'SOLICITUD_ENVIADA',
    'SOLICITUD_ASIGNADA',
    'SOLICITUD_EN_REVISION',
    'SOLICITUD_OBSERVADA',
    'SOLICITUD_APROBADA',
    'SOLICITUD_RECHAZADA',
    'DOCUMENTACION_FALTANTE',
    'MENSAJE_GENERAL',
    'RECORDATORIO'
  ) NOT NULL,
  `asunto` VARCHAR(500) NOT NULL,
  `mensaje` TEXT NOT NULL,
  `urgencia` ENUM('BAJA', 'MEDIA', 'ALTA') DEFAULT 'MEDIA',

  -- Canales de envío
  `canal_envio` ENUM('EMAIL', 'SMS', 'WHATSAPP', 'EMAIL_SMS', 'SISTEMA') DEFAULT 'EMAIL',

  -- Estado de envío EMAIL
  `email_enviado` TINYINT(1) DEFAULT 0,
  `email_fecha_envio` DATETIME DEFAULT NULL,
  `email_error` TEXT DEFAULT NULL,

  -- Estado de envío SMS
  `sms_enviado` TINYINT(1) DEFAULT 0,
  `sms_fecha_envio` DATETIME DEFAULT NULL,
  `sms_error` TEXT DEFAULT NULL,

  -- Estado de envío WhatsApp
  `whatsapp_enviado` TINYINT(1) DEFAULT 0,
  `whatsapp_fecha_envio` DATETIME DEFAULT NULL,
  `whatsapp_error` TEXT DEFAULT NULL,

  -- Control de lectura
  `leido` TINYINT(1) DEFAULT 0,
  `fecha_lectura` DATETIME DEFAULT NULL,

  -- Auditoría
  `id_usuario_remitente` INT(11) DEFAULT NULL COMMENT 'Usuario que genera la notificación',
  `fecha_creacion` DATETIME DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (`id_notificacion`),
  INDEX idx_obra_social (`id_obra_social`),
  INDEX idx_empadronamiento (`id_empadronamiento`),
  INDEX idx_destinatario (`id_usuario_destinatario`),
  INDEX idx_tipo_notificacion (`tipo_notificacion`),
  INDEX idx_leido (`leido`),
  INDEX idx_fecha_creacion (`fecha_creacion`),
  CONSTRAINT `fk_notif_obra_social` FOREIGN KEY (`id_obra_social`) REFERENCES `rec_obrasoc` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_notif_empadronamiento` FOREIGN KEY (`id_empadronamiento`) REFERENCES `sist_empadronamiento_said` (`id_empadronamiento`),
  CONSTRAINT `fk_notif_usuario_destinatario` FOREIGN KEY (`id_usuario_destinatario`) REFERENCES `sist_usuarios` (`id_usuario`),
  CONSTRAINT `fk_notif_usuario_remitente` FOREIGN KEY (`id_usuario_remitente`) REFERENCES `sist_usuarios` (`id_usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Notificaciones del sistema';

--
-- Tabla: sist_empadronamiento_historial_estados
-- Descripción: Historial de cambios de estado de las solicitudes
--
CREATE TABLE `sist_empadronamiento_historial_estados` (
  `id_historial` INT(11) NOT NULL AUTO_INCREMENT,
  `id_empadronamiento` INT(11) NOT NULL,
  `estado_anterior` ENUM(
    'BORRADOR',
    'ENVIADO',
    'EN_REVISION',
    'OBSERVADO',
    'APROBADO',
    'RECHAZADO',
    'CANCELADO'
  ) DEFAULT NULL,
  `estado_nuevo` ENUM(
    'BORRADOR',
    'ENVIADO',
    'EN_REVISION',
    'OBSERVADO',
    'APROBADO',
    'RECHAZADO',
    'CANCELADO'
  ) NOT NULL,
  `id_usuario` INT(11) DEFAULT NULL COMMENT 'Usuario que realizó el cambio',
  `comentario` TEXT DEFAULT NULL,
  `observaciones` TEXT DEFAULT NULL,
  `fecha_cambio` DATETIME DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (`id_historial`),
  INDEX idx_empadronamiento (`id_empadronamiento`),
  INDEX idx_estado_nuevo (`estado_nuevo`),
  INDEX idx_fecha_cambio (`fecha_cambio`),
  CONSTRAINT `fk_historial_empadronamiento` FOREIGN KEY (`id_empadronamiento`) REFERENCES `sist_empadronamiento_said` (`id_empadronamiento`) ON DELETE CASCADE,
  CONSTRAINT `fk_historial_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `sist_usuarios` (`id_usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Historial de estados de empadronamiento';

--
-- Tabla: sist_comentarios_empadronamiento
-- Descripción: Comentarios y comunicación entre proveedores y auditores
--
CREATE TABLE `sist_comentarios_empadronamiento` (
  `id_comentario` INT(11) NOT NULL AUTO_INCREMENT,
  `id_empadronamiento` INT(11) NOT NULL,
  `id_usuario` INT(11) NOT NULL COMMENT 'Usuario que hace el comentario',
  `tipo_usuario` ENUM('PROVEEDOR', 'AUDITOR', 'ADMIN') NOT NULL,
  `comentario` TEXT NOT NULL,
  `es_interno` TINYINT(1) DEFAULT 0 COMMENT '1 = solo visible para auditores, 0 = visible para todos',
  `fecha_comentario` DATETIME DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (`id_comentario`),
  INDEX idx_empadronamiento (`id_empadronamiento`),
  INDEX idx_usuario (`id_usuario`),
  INDEX idx_fecha (`fecha_comentario`),
  CONSTRAINT `fk_comentario_empadronamiento` FOREIGN KEY (`id_empadronamiento`) REFERENCES `sist_empadronamiento_said` (`id_empadronamiento`) ON DELETE CASCADE,
  CONSTRAINT `fk_comentario_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `sist_usuarios` (`id_usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Comentarios en solicitudes';

--
-- Tabla: sist_configuracion_notificaciones
-- Descripción: Configuración de notificaciones por usuario
--
CREATE TABLE `sist_configuracion_notificaciones` (
  `id_config` INT(11) NOT NULL AUTO_INCREMENT,
  `id_usuario` INT(11) NOT NULL,
  `tipo_notificacion` VARCHAR(100) NOT NULL,
  `email_activo` TINYINT(1) DEFAULT 1,
  `sms_activo` TINYINT(1) DEFAULT 0,
  `whatsapp_activo` TINYINT(1) DEFAULT 0,
  `sistema_activo` TINYINT(1) DEFAULT 1,
  `fecha_modificacion` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id_config`),
  UNIQUE KEY `uk_usuario_tipo` (`id_usuario`, `tipo_notificacion`),
  CONSTRAINT `fk_config_notif_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `sist_usuarios` (`id_usuario`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Configuración de notificaciones por usuario';

--
-- Tabla: sist_plantillas_notificaciones
-- Descripción: Templates de notificaciones configurables
--
CREATE TABLE `sist_plantillas_notificaciones` (
  `id_plantilla` INT(11) NOT NULL AUTO_INCREMENT,
  `id_obra_social` INT(11) DEFAULT NULL COMMENT 'NULL = plantilla global, ID = específica de obra social',
  `codigo` VARCHAR(100) NOT NULL COMMENT 'Código identificador de la plantilla',
  `nombre` VARCHAR(255) NOT NULL,
  `tipo_notificacion` VARCHAR(100) NOT NULL,
  `asunto_email` VARCHAR(500) DEFAULT NULL,
  `cuerpo_email` TEXT DEFAULT NULL,
  `cuerpo_sms` VARCHAR(500) DEFAULT NULL COMMENT 'Máximo 500 caracteres para SMS',
  `variables_disponibles` JSON DEFAULT NULL COMMENT 'Lista de variables que se pueden usar {paciente_nombre}, etc',
  `activo` TINYINT(1) DEFAULT 1,
  `fecha_alta` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `fecha_modificacion` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id_plantilla`),
  UNIQUE KEY `uk_codigo_obra_social` (`codigo`, `id_obra_social`),
  INDEX idx_tipo (`tipo_notificacion`),
  CONSTRAINT `fk_plantilla_obra_social` FOREIGN KEY (`id_obra_social`) REFERENCES `rec_obrasoc` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Plantillas de notificaciones';

COMMIT;
