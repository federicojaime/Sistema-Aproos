-- =====================================================
-- SISTEMA DE TOKENS PARA CONSUMO DE PRESTACIONES - V5
-- =====================================================
-- Fecha: 2025-10-31
-- Descripción: Creación sin FK, luego se agregan las FK
-- =====================================================

-- 1. Agregar campos de consumo a la tabla de prestaciones (solo si no existen)
SET @column_check = (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'sist_solicitudes_prestaciones'
    AND COLUMN_NAME = 'cantidad_consumida'
);

SET @sql = IF(@column_check = 0,
  'ALTER TABLE sist_solicitudes_prestaciones
   ADD COLUMN cantidad_consumida INT DEFAULT 0,
   ADD COLUMN fecha_primer_consumo DATETIME NULL,
   ADD COLUMN fecha_ultimo_consumo DATETIME NULL',
  'SELECT ''Las columnas de consumo ya existen'' AS info'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2. Crear tabla de tokens SIN foreign keys
CREATE TABLE IF NOT EXISTS sist_tokens_prestaciones (
  id_token INT PRIMARY KEY AUTO_INCREMENT,
  token VARCHAR(100) NOT NULL UNIQUE,
  id_solicitud_prestacion INT NOT NULL,
  dni_afiliado VARCHAR(20) NOT NULL,
  fecha_generacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_expiracion DATETIME NOT NULL,
  minutos_validez INT DEFAULT 30,
  estado ENUM('ACTIVO', 'USADO', 'EXPIRADO', 'CANCELADO') DEFAULT 'ACTIVO',
  usado BOOLEAN DEFAULT FALSE,
  fecha_uso DATETIME NULL,
  id_proveedor_valido INT NULL,
  id_usuario_valido INT NULL,
  ip_generacion VARCHAR(45) NULL,
  ip_validacion VARCHAR(45) NULL,
  observaciones TEXT NULL,
  KEY idx_token_code (token),
  KEY idx_token_prestacion (id_solicitud_prestacion),
  KEY idx_token_dni (dni_afiliado),
  KEY idx_token_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Crear tabla de historial SIN foreign keys
CREATE TABLE IF NOT EXISTS sist_historial_consumo_prestaciones (
  id_historial INT PRIMARY KEY AUTO_INCREMENT,
  id_solicitud_prestacion INT NOT NULL,
  id_token INT NOT NULL,
  fecha_consumo DATETIME DEFAULT CURRENT_TIMESTAMP,
  cantidad_consumida INT DEFAULT 1,
  id_proveedor INT NOT NULL,
  id_usuario_registro INT NOT NULL,
  dni_afiliado VARCHAR(20) NOT NULL,
  observaciones TEXT NULL,
  ubicacion VARCHAR(255) NULL,
  KEY idx_hist_prest (id_solicitud_prestacion),
  KEY idx_hist_token (id_token),
  KEY idx_hist_usuario (id_usuario_registro)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Crear tabla de notificaciones SIN foreign keys
CREATE TABLE IF NOT EXISTS sist_notificaciones_prestaciones (
  id_notificacion INT PRIMARY KEY AUTO_INCREMENT,
  id_solicitud_prestacion INT NOT NULL,
  tipo_notificacion ENUM('APROBACION', 'TOKEN_GENERADO', 'TOKEN_USADO', 'TOKEN_EXPIRADO') NOT NULL,
  destinatario_tipo ENUM('PACIENTE', 'PROVEEDOR', 'AMBOS') NOT NULL,
  email_destinatario VARCHAR(255) NOT NULL,
  enviado BOOLEAN DEFAULT FALSE,
  fecha_envio DATETIME NULL,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  asunto VARCHAR(255) NULL,
  mensaje TEXT NULL,
  intentos_envio INT DEFAULT 0,
  ultimo_error TEXT NULL,
  KEY idx_notif_prest (id_solicitud_prestacion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. AHORA agregar las foreign keys
ALTER TABLE sist_tokens_prestaciones
ADD CONSTRAINT fk_tokens_prest_v5
  FOREIGN KEY (id_solicitud_prestacion)
  REFERENCES sist_solicitudes_prestaciones(id_solicitud_prestacion)
  ON DELETE CASCADE;

ALTER TABLE sist_historial_consumo_prestaciones
ADD CONSTRAINT fk_hist_prest_v5
  FOREIGN KEY (id_solicitud_prestacion)
  REFERENCES sist_solicitudes_prestaciones(id_solicitud_prestacion)
  ON DELETE CASCADE;

ALTER TABLE sist_historial_consumo_prestaciones
ADD CONSTRAINT fk_hist_token_v5
  FOREIGN KEY (id_token)
  REFERENCES sist_tokens_prestaciones(id_token)
  ON DELETE CASCADE;

ALTER TABLE sist_historial_consumo_prestaciones
ADD CONSTRAINT fk_hist_usuario_v5
  FOREIGN KEY (id_usuario_registro)
  REFERENCES sist_usuarios(id_usuario)
  ON DELETE CASCADE;

ALTER TABLE sist_notificaciones_prestaciones
ADD CONSTRAINT fk_notif_prest_v5
  FOREIGN KEY (id_solicitud_prestacion)
  REFERENCES sist_solicitudes_prestaciones(id_solicitud_prestacion)
  ON DELETE CASCADE;

-- 6. Crear vista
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
  sp.fecha_primer_consumo,
  sp.fecha_ultimo_consumo,
  ss.numero_solicitud,
  ss.dni_afiliado,
  ss.apellido_afiliado,
  ss.nombre_afiliado,
  (SELECT COUNT(*) FROM sist_tokens_prestaciones WHERE id_solicitud_prestacion = sp.id_solicitud_prestacion AND estado = 'ACTIVO') as tokens_activos,
  (SELECT COUNT(*) FROM sist_tokens_prestaciones WHERE id_solicitud_prestacion = sp.id_solicitud_prestacion AND usado = TRUE) as tokens_usados,
  (SELECT COUNT(*) FROM sist_historial_consumo_prestaciones WHERE id_solicitud_prestacion = sp.id_solicitud_prestacion) as total_consumos
FROM sist_solicitudes_prestaciones sp
INNER JOIN sist_solicitudes_said ss ON sp.id_solicitud = ss.id_solicitud
WHERE sp.estado_autorizacion = 'APROBADA';

-- 7. Procedimiento almacenado
DROP PROCEDURE IF EXISTS sp_limpiar_tokens_expirados;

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

-- 8. Verificación
SELECT 'Migración completada' as status;

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================
