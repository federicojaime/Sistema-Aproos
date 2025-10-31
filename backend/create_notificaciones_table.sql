-- Crear tabla de notificaciones
CREATE TABLE IF NOT EXISTS sist_notificaciones (
  id_notificacion INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  titulo VARCHAR(255) NOT NULL,
  mensaje TEXT NOT NULL,
  tipo ENUM('info', 'success', 'warning', 'error') DEFAULT 'info',
  leida TINYINT(1) DEFAULT 0,
  url VARCHAR(500) NULL COMMENT 'URL a la que redirige la notificación al hacer click',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_lectura TIMESTAMP NULL,
  INDEX idx_usuario_leida (id_usuario, leida),
  INDEX idx_fecha (fecha_creacion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
