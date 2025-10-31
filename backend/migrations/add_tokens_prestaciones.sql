-- =====================================================
-- SISTEMA DE TOKENS PARA CONSUMO DE PRESTACIONES
-- =====================================================
-- Fecha: 2025-10-31
-- Descripción: Agrega funcionalidad de tokens para validar
--              el consumo de prestaciones aprobadas
-- =====================================================

-- 1. Agregar campos de consumo a la tabla de prestaciones
ALTER TABLE sist_solicitudes_prestaciones
ADD COLUMN cantidad_consumida INT DEFAULT 0 COMMENT 'Cantidad de prestaciones ya consumidas',
ADD COLUMN fecha_primer_consumo DATETIME NULL COMMENT 'Fecha del primer consumo de la prestación',
ADD COLUMN fecha_ultimo_consumo DATETIME NULL COMMENT 'Fecha del último consumo de la prestación';

-- 2. Crear tabla de tokens de prestaciones
CREATE TABLE IF NOT EXISTS sist_tokens_prestaciones (
  id_token INT PRIMARY KEY AUTO_INCREMENT,
  token VARCHAR(100) NOT NULL UNIQUE COMMENT 'Código del token (6-8 caracteres alfanuméricos)',
  id_solicitud_prestacion INT NOT NULL COMMENT 'ID de la prestación a consumir',
  id_paciente INT NOT NULL COMMENT 'ID del paciente que genera el token',

  -- Control de validez
  fecha_generacion DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora de generación del token',
  fecha_expiracion DATETIME NOT NULL COMMENT 'Fecha y hora de expiración del token',
  minutos_validez INT DEFAULT 30 COMMENT 'Minutos de validez del token',

  -- Estado del token
  estado ENUM('ACTIVO', 'USADO', 'EXPIRADO', 'CANCELADO') DEFAULT 'ACTIVO',

  -- Información de uso
  usado BOOLEAN DEFAULT FALSE COMMENT 'Indica si el token fue usado',
  fecha_uso DATETIME NULL COMMENT 'Fecha y hora en que se usó el token',
  id_proveedor_valido INT NULL COMMENT 'ID del proveedor que validó el token',
  id_usuario_valido INT NULL COMMENT 'ID del usuario que validó el token',

  -- Metadata
  ip_generacion VARCHAR(45) NULL COMMENT 'IP desde donde se generó el token',
  ip_validacion VARCHAR(45) NULL COMMENT 'IP desde donde se validó el token',
  observaciones TEXT NULL COMMENT 'Observaciones sobre el uso del token',

  -- Índices y constraints
  INDEX idx_token (token),
  INDEX idx_prestacion (id_solicitud_prestacion),
  INDEX idx_paciente (id_paciente),
  INDEX idx_estado (estado),
  INDEX idx_fecha_expiracion (fecha_expiracion),
  INDEX idx_usado (usado),

  CONSTRAINT fk_token_prestacion
    FOREIGN KEY (id_solicitud_prestacion)
    REFERENCES sist_solicitudes_prestaciones(id_solicitud_prestacion)
    ON DELETE CASCADE,

  CONSTRAINT fk_token_paciente
    FOREIGN KEY (id_paciente)
    REFERENCES sist_pacientes(id_paciente)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Tokens de validación para consumo de prestaciones aprobadas';

-- 3. Crear tabla de historial de consumo de prestaciones
CREATE TABLE IF NOT EXISTS sist_historial_consumo_prestaciones (
  id_historial INT PRIMARY KEY AUTO_INCREMENT,
  id_solicitud_prestacion INT NOT NULL COMMENT 'ID de la prestación consumida',
  id_token INT NOT NULL COMMENT 'ID del token usado para el consumo',

  -- Información del consumo
  fecha_consumo DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora del consumo',
  cantidad_consumida INT DEFAULT 1 COMMENT 'Cantidad consumida en esta validación',

  -- Información del proveedor
  id_proveedor INT NOT NULL COMMENT 'ID del proveedor que realizó la prestación',
  id_usuario_registro INT NOT NULL COMMENT 'ID del usuario que registró el consumo',

  -- Información del paciente
  id_paciente INT NOT NULL COMMENT 'ID del paciente que recibió la prestación',

  -- Metadata
  observaciones TEXT NULL COMMENT 'Observaciones del consumo',
  ubicacion VARCHAR(255) NULL COMMENT 'Lugar donde se realizó la prestación',

  -- Índices
  INDEX idx_prestacion_consumo (id_solicitud_prestacion),
  INDEX idx_token_consumo (id_token),
  INDEX idx_fecha_consumo (fecha_consumo),
  INDEX idx_proveedor (id_proveedor),
  INDEX idx_paciente_historial (id_paciente),

  CONSTRAINT fk_historial_prestacion
    FOREIGN KEY (id_solicitud_prestacion)
    REFERENCES sist_solicitudes_prestaciones(id_solicitud_prestacion)
    ON DELETE CASCADE,

  CONSTRAINT fk_historial_token
    FOREIGN KEY (id_token)
    REFERENCES sist_tokens_prestaciones(id_token)
    ON DELETE CASCADE,

  CONSTRAINT fk_historial_paciente
    FOREIGN KEY (id_paciente)
    REFERENCES sist_pacientes(id_paciente)
    ON DELETE CASCADE,

  CONSTRAINT fk_historial_usuario
    FOREIGN KEY (id_usuario_registro)
    REFERENCES sist_usuarios(id_usuario)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Historial de consumo de prestaciones aprobadas';

-- 4. Crear tabla de notificaciones enviadas
CREATE TABLE IF NOT EXISTS sist_notificaciones_prestaciones (
  id_notificacion INT PRIMARY KEY AUTO_INCREMENT,
  id_solicitud_prestacion INT NOT NULL COMMENT 'ID de la prestación',
  tipo_notificacion ENUM('APROBACION', 'TOKEN_GENERADO', 'TOKEN_USADO', 'TOKEN_EXPIRADO') NOT NULL,

  -- Destinatario
  destinatario_tipo ENUM('PACIENTE', 'PROVEEDOR', 'AMBOS') NOT NULL,
  email_destinatario VARCHAR(255) NOT NULL,

  -- Control de envío
  enviado BOOLEAN DEFAULT FALSE,
  fecha_envio DATETIME NULL,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,

  -- Contenido
  asunto VARCHAR(255) NULL,
  mensaje TEXT NULL,

  -- Error handling
  intentos_envio INT DEFAULT 0,
  ultimo_error TEXT NULL,

  INDEX idx_prestacion_notif (id_solicitud_prestacion),
  INDEX idx_enviado (enviado),
  INDEX idx_tipo_notif (tipo_notificacion),

  CONSTRAINT fk_notif_prestacion
    FOREIGN KEY (id_solicitud_prestacion)
    REFERENCES sist_solicitudes_prestaciones(id_solicitud_prestacion)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Registro de notificaciones enviadas por prestaciones';

-- 5. Crear vista para consultas frecuentes
CREATE OR REPLACE VIEW vista_prestaciones_consumo AS
SELECT
  sp.id_solicitud_prestacion,
  sp.id_solicitud,
  sp.codigo_prestacion,
  sp.descripcion_prestacion,
  sp.estado_autorizacion,
  sp.cantidad_autorizada,
  sp.cantidad_consumida,
  COALESCE(sp.cantidad_consumida, 0) as consumidas,
  (sp.cantidad_autorizada - COALESCE(sp.cantidad_consumida, 0)) as disponibles,
  sp.fecha_autorizacion,
  sp.fecha_primer_consumo,
  sp.fecha_ultimo_consumo,

  -- Información de la solicitud
  ss.numero_solicitud,
  ss.dni_afiliado,
  ss.apellido_afiliado,
  ss.nombre_afiliado,

  -- Contadores
  (SELECT COUNT(*) FROM sist_tokens_prestaciones WHERE id_solicitud_prestacion = sp.id_solicitud_prestacion AND estado = 'ACTIVO') as tokens_activos,
  (SELECT COUNT(*) FROM sist_tokens_prestaciones WHERE id_solicitud_prestacion = sp.id_solicitud_prestacion AND usado = TRUE) as tokens_usados,
  (SELECT COUNT(*) FROM sist_historial_consumo_prestaciones WHERE id_solicitud_prestacion = sp.id_solicitud_prestacion) as total_consumos

FROM sist_solicitudes_prestaciones sp
INNER JOIN sist_solicitudes_said ss ON sp.id_solicitud = ss.id_solicitud
WHERE sp.estado_autorizacion = 'APROBADA';

-- 6. Procedimiento almacenado para limpiar tokens expirados
DELIMITER $$

CREATE PROCEDURE sp_limpiar_tokens_expirados()
BEGIN
  UPDATE sist_tokens_prestaciones
  SET estado = 'EXPIRADO'
  WHERE estado = 'ACTIVO'
    AND fecha_expiracion < NOW()
    AND usado = FALSE;

  SELECT ROW_COUNT() as tokens_expirados;
END$$

DELIMITER ;

-- 7. Evento automático para limpiar tokens expirados cada hora
-- (Descomentar si se desea activar)
/*
CREATE EVENT IF NOT EXISTS evento_limpiar_tokens
ON SCHEDULE EVERY 1 HOUR
DO
  CALL sp_limpiar_tokens_expirados();
*/

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================
