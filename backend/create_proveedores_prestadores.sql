-- ============================================================================
-- SISTEMA APROOS - TABLAS DE PRESTADORES DE PROVEEDORES
-- ============================================================================
-- Los proveedores SON los prestadores de servicio.
-- Cuando se crea un usuario proveedor, automáticamente se crean sus registros
-- como prestador en las 3 categorías (DII, DIS, TRD).
-- ============================================================================

-- Tabla de prestadores DII (institucionales) de proveedores
CREATE TABLE IF NOT EXISTS sist_proveedores_prestador_dii (
  id_prestador_dii INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL COMMENT 'FK a sist_usuarios - el proveedor',

  razon_social VARCHAR(255) NOT NULL,
  cuit VARCHAR(20) NOT NULL,
  direccion TEXT,
  localidad VARCHAR(150),
  responsable_nombre VARCHAR(255),
  telefono VARCHAR(50),
  email VARCHAR(255),

  -- Metadata
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion TIMESTAMP NULL ON UPDATE CURRENT_TIMESTAMP,
  activo BOOLEAN DEFAULT TRUE,

  FOREIGN KEY (id_usuario) REFERENCES sist_usuarios(id_usuario) ON DELETE CASCADE,
  UNIQUE KEY unique_proveedor_dii (id_usuario),
  INDEX idx_usuario (id_usuario),
  INDEX idx_activo (activo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Prestadores DII (institucionales) - datos del proveedor';

-- Tabla de prestadores DIS (individuales) de proveedores
CREATE TABLE IF NOT EXISTS sist_proveedores_prestador_dis (
  id_prestador_dis INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL COMMENT 'FK a sist_usuarios - el proveedor',

  razon_social VARCHAR(255) NOT NULL,
  cuit VARCHAR(20) NOT NULL,
  direccion_atencion TEXT,
  localidad VARCHAR(150),
  telefono_1 VARCHAR(50),
  telefono_2 VARCHAR(50),
  email VARCHAR(255),

  -- Metadata
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion TIMESTAMP NULL ON UPDATE CURRENT_TIMESTAMP,
  activo BOOLEAN DEFAULT TRUE,

  FOREIGN KEY (id_usuario) REFERENCES sist_usuarios(id_usuario) ON DELETE CASCADE,
  UNIQUE KEY unique_proveedor_dis (id_usuario),
  INDEX idx_usuario (id_usuario),
  INDEX idx_activo (activo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Prestadores DIS (individuales) - datos del proveedor';

-- Tabla de prestadores TRD (transporte) de proveedores
CREATE TABLE IF NOT EXISTS sist_proveedores_prestador_trd (
  id_prestador_trd INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL COMMENT 'FK a sist_usuarios - el proveedor',

  razon_social VARCHAR(255) NOT NULL,
  cuit VARCHAR(20) NOT NULL,
  fecha_venc_rugepresa DATE,
  cantidad_vehiculos INT DEFAULT 0,
  direccion TEXT,
  localidad VARCHAR(150),
  telefono_1 VARCHAR(50),
  telefono_2 VARCHAR(50),
  email VARCHAR(255),

  -- Metadata
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion TIMESTAMP NULL ON UPDATE CURRENT_TIMESTAMP,
  activo BOOLEAN DEFAULT TRUE,

  FOREIGN KEY (id_usuario) REFERENCES sist_usuarios(id_usuario) ON DELETE CASCADE,
  UNIQUE KEY unique_proveedor_trd (id_usuario),
  INDEX idx_usuario (id_usuario),
  INDEX idx_activo (activo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Prestadores TRD (transporte) - datos del proveedor';
