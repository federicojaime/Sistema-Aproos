-- Tabla principal de solicitudes SAID
CREATE TABLE IF NOT EXISTS sist_solicitudes_said (
  id_solicitud INT AUTO_INCREMENT PRIMARY KEY,
  numero_solicitud VARCHAR(50) UNIQUE NOT NULL COMMENT 'Número único de solicitud generado automáticamente',

  -- Datos del paciente/afiliado
  id_paciente INT NOT NULL COMMENT 'FK a rec_paciente',
  dni_afiliado INT NOT NULL,
  numero_afiliado VARCHAR(100),
  apellido_afiliado VARCHAR(255) NOT NULL,
  nombre_afiliado VARCHAR(255) NOT NULL,
  fecha_nacimiento DATE,
  edad INT,
  direccion_domicilio TEXT,
  localidad VARCHAR(150),
  telefono_contacto_1 VARCHAR(50),
  telefono_contacto_2 VARCHAR(50),
  email VARCHAR(255),

  -- Datos del familiar responsable
  familiar_apellido VARCHAR(255),
  familiar_nombre VARCHAR(255),
  familiar_vinculo VARCHAR(100),
  familiar_direccion TEXT,
  familiar_localidad VARCHAR(150),
  familiar_telefono_1 VARCHAR(50),
  familiar_telefono_2 VARCHAR(50),
  familiar_email VARCHAR(255),

  -- Certificado Único de Discapacidad (CUD)
  cud_numero VARCHAR(100) NOT NULL,
  cud_fecha_vencimiento DATE,
  cud_plazo_validez VARCHAR(255),
  orientacion_prestacional TEXT,

  -- Estado de la solicitud
  estado ENUM('PENDIENTE', 'EN_REVISION', 'APROBADA', 'RECHAZADA', 'OBSERVADA') DEFAULT 'PENDIENTE',
  estado_fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  -- Auditoría
  id_auditor INT COMMENT 'FK a sist_usuarios',
  fecha_asignacion_auditor TIMESTAMP NULL,
  fecha_resolucion TIMESTAMP NULL,
  observaciones_auditor TEXT,
  motivo_rechazo TEXT,

  -- Documentación adjunta
  tiene_cud BOOLEAN DEFAULT FALSE,
  tiene_indicacion_tratamiento BOOLEAN DEFAULT FALSE,
  tiene_historia_clinica BOOLEAN DEFAULT FALSE,
  tiene_acta_acuerdo BOOLEAN DEFAULT FALSE,
  tiene_fps BOOLEAN DEFAULT FALSE,
  tiene_fim BOOLEAN DEFAULT FALSE,

  -- Metadata
  id_obra_social INT NOT NULL,
  creado_por INT NOT NULL COMMENT 'FK a sist_usuarios',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  modificado_por INT,
  fecha_modificacion TIMESTAMP NULL,

  FOREIGN KEY (id_paciente) REFERENCES rec_paciente(id),
  FOREIGN KEY (id_obra_social) REFERENCES rec_obrasoc(id),
  FOREIGN KEY (creado_por) REFERENCES sist_usuarios(id_usuario),
  FOREIGN KEY (modificado_por) REFERENCES sist_usuarios(id_usuario),
  FOREIGN KEY (id_auditor) REFERENCES sist_usuarios(id_usuario),

  INDEX idx_numero_solicitud (numero_solicitud),
  INDEX idx_dni_afiliado (dni_afiliado),
  INDEX idx_estado (estado),
  INDEX idx_id_auditor (id_auditor),
  INDEX idx_fecha_creacion (fecha_creacion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de prestadores DII (institucionales)
CREATE TABLE IF NOT EXISTS sist_solicitudes_prestadores_dii (
  id_prestador_dii INT AUTO_INCREMENT PRIMARY KEY,
  id_solicitud INT NOT NULL,

  razon_social VARCHAR(255) NOT NULL,
  cuit VARCHAR(20) NOT NULL,
  direccion TEXT,
  localidad VARCHAR(150),
  responsable_nombre VARCHAR(255),
  telefono VARCHAR(50),
  email VARCHAR(255),
  fecha_inicio_prestacion DATE,

  FOREIGN KEY (id_solicitud) REFERENCES sist_solicitudes_said(id_solicitud) ON DELETE CASCADE,
  INDEX idx_solicitud (id_solicitud)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de prestadores DIS (individuales)
CREATE TABLE IF NOT EXISTS sist_solicitudes_prestadores_dis (
  id_prestador_dis INT AUTO_INCREMENT PRIMARY KEY,
  id_solicitud INT NOT NULL,

  razon_social VARCHAR(255) NOT NULL,
  cuit VARCHAR(20) NOT NULL,
  direccion_atencion TEXT,
  localidad VARCHAR(150),
  telefono_1 VARCHAR(50),
  telefono_2 VARCHAR(50),
  email VARCHAR(255),
  fecha_inicio_prestacion DATE,

  FOREIGN KEY (id_solicitud) REFERENCES sist_solicitudes_said(id_solicitud) ON DELETE CASCADE,
  INDEX idx_solicitud (id_solicitud)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de prestadores TRD (transporte)
CREATE TABLE IF NOT EXISTS sist_solicitudes_prestadores_trd (
  id_prestador_trd INT AUTO_INCREMENT PRIMARY KEY,
  id_solicitud INT NOT NULL,

  razon_social VARCHAR(255) NOT NULL,
  cuit VARCHAR(20) NOT NULL,
  fecha_venc_rugepresa DATE,
  cantidad_vehiculos INT,
  direccion TEXT,
  localidad VARCHAR(150),
  telefono_1 VARCHAR(50),
  telefono_2 VARCHAR(50),
  email VARCHAR(255),
  fecha_inicio_prestacion DATE,

  FOREIGN KEY (id_solicitud) REFERENCES sist_solicitudes_said(id_solicitud) ON DELETE CASCADE,
  INDEX idx_solicitud (id_solicitud)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de rutas de transporte
CREATE TABLE IF NOT EXISTS sist_solicitudes_rutas_transporte (
  id_ruta INT AUTO_INCREMENT PRIMARY KEY,
  id_prestador_trd INT NOT NULL,

  domicilio_afiliado TEXT,
  domicilio_prestacion TEXT,
  nombre_institucion VARCHAR(255),
  dias_semana VARCHAR(255) COMMENT 'Días separados por coma: Lunes,Martes,etc',
  horarios VARCHAR(255),
  dependencia ENUM('SI', 'NO'),
  cantidad_km DECIMAL(10,2),
  cantidad_km_autorizados DECIMAL(10,2),

  FOREIGN KEY (id_prestador_trd) REFERENCES sist_solicitudes_prestadores_trd(id_prestador_trd) ON DELETE CASCADE,
  INDEX idx_prestador_trd (id_prestador_trd)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de prestaciones solicitadas (el "carrito")
CREATE TABLE IF NOT EXISTS sist_solicitudes_prestaciones (
  id_solicitud_prestacion INT AUTO_INCREMENT PRIMARY KEY,
  id_solicitud INT NOT NULL,
  tipo_prestador ENUM('DII', 'DIS', 'TRD') NOT NULL COMMENT 'Agrupador del prestador',
  id_prestador_referencia INT COMMENT 'ID del prestador DII, DIS o TRD según tipo',

  -- Datos de la prestación
  id_prestacion INT NOT NULL COMMENT 'FK a sist_nomenclador_prestaciones',
  codigo_prestacion VARCHAR(20) NOT NULL,
  descripcion_prestacion TEXT,
  valor_unitario DECIMAL(10,2),

  -- Detalles de la solicitud
  mes_inicio VARCHAR(20) COMMENT 'Mes y año de inicio',
  frecuencia_mensual INT COMMENT 'Cantidad de veces al mes',

  -- Estado de autorización
  estado_autorizacion ENUM('PENDIENTE', 'APROBADA', 'RECHAZADA', 'OBSERVADA') DEFAULT 'PENDIENTE',
  codigo_autorizado VARCHAR(50) COMMENT 'Código de autorización generado',
  cantidad_autorizada INT COMMENT 'Frecuencia autorizada (puede ser menor a la solicitada)',
  observaciones TEXT,

  FOREIGN KEY (id_solicitud) REFERENCES sist_solicitudes_said(id_solicitud) ON DELETE CASCADE,
  FOREIGN KEY (id_prestacion) REFERENCES sist_nomenclador_prestaciones(id_prestacion),
  INDEX idx_solicitud (id_solicitud),
  INDEX idx_estado_autorizacion (estado_autorizacion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de archivos adjuntos
CREATE TABLE IF NOT EXISTS sist_solicitudes_archivos (
  id_archivo INT AUTO_INCREMENT PRIMARY KEY,
  id_solicitud INT NOT NULL,

  tipo_documento ENUM('CUD', 'INDICACION_TRATAMIENTO', 'HISTORIA_CLINICA', 'ACTA_ACUERDO', 'FPS', 'FIM', 'OTRO') NOT NULL,
  nombre_archivo VARCHAR(255) NOT NULL,
  ruta_archivo VARCHAR(500) NOT NULL,
  tamano_bytes BIGINT,
  tipo_mime VARCHAR(100),

  fecha_subida TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  subido_por INT NOT NULL,

  FOREIGN KEY (id_solicitud) REFERENCES sist_solicitudes_said(id_solicitud) ON DELETE CASCADE,
  FOREIGN KEY (subido_por) REFERENCES sist_usuarios(id_usuario),
  INDEX idx_solicitud (id_solicitud),
  INDEX idx_tipo_documento (tipo_documento)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de historial de cambios de estado
CREATE TABLE IF NOT EXISTS sist_solicitudes_historial (
  id_historial INT AUTO_INCREMENT PRIMARY KEY,
  id_solicitud INT NOT NULL,

  estado_anterior ENUM('PENDIENTE', 'EN_REVISION', 'APROBADA', 'RECHAZADA', 'OBSERVADA'),
  estado_nuevo ENUM('PENDIENTE', 'EN_REVISION', 'APROBADA', 'RECHAZADA', 'OBSERVADA'),
  observaciones TEXT,

  fecha_cambio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  realizado_por INT NOT NULL,

  FOREIGN KEY (id_solicitud) REFERENCES sist_solicitudes_said(id_solicitud) ON DELETE CASCADE,
  FOREIGN KEY (realizado_por) REFERENCES sist_usuarios(id_usuario),
  INDEX idx_solicitud (id_solicitud),
  INDEX idx_fecha_cambio (fecha_cambio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
