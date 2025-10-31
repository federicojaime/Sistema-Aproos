-- ============================================
-- TABLAS DE EMPADRONAMIENTO SAID
-- Integradas con rec_paciente existente
-- Prefijo: sist_
-- ============================================

--
-- Tabla: sist_paciente_familiar_responsable
-- Descripción: Familiares responsables del paciente
-- Nota: Se relaciona con rec_paciente.id
--
CREATE TABLE `sist_paciente_familiar_responsable` (
  `id_familiar` INT(11) NOT NULL AUTO_INCREMENT,
  `id_paciente` INT(11) NOT NULL COMMENT 'FK a rec_paciente.id',
  `apellido` VARCHAR(100) NOT NULL,
  `nombre` VARCHAR(100) NOT NULL,
  `vinculo` VARCHAR(100) DEFAULT NULL COMMENT 'Relación con el paciente (padre, madre, tutor, etc)',
  `dni` VARCHAR(20) DEFAULT NULL,

  -- Domicilio
  `direccion_completa` TEXT DEFAULT NULL,
  `localidad` VARCHAR(150) DEFAULT NULL,

  -- Contacto
  `telefono_1` VARCHAR(50) DEFAULT NULL,
  `telefono_2` VARCHAR(50) DEFAULT NULL,
  `email` VARCHAR(255) DEFAULT NULL,

  `principal` TINYINT(1) DEFAULT 0 COMMENT '1 = responsable principal',
  `activo` TINYINT(1) DEFAULT 1,
  `fecha_alta` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `fecha_modificacion` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id_familiar`),
  INDEX idx_paciente (`id_paciente`),
  INDEX idx_principal (`principal`),
  CONSTRAINT `fk_familiar_paciente` FOREIGN KEY (`id_paciente`) REFERENCES `rec_paciente` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Familiares responsables de pacientes';

--
-- Tabla: sist_empadronamiento_said
-- Descripción: Formulario de preautorización de tratamiento SAID
-- Nota: Se relaciona con rec_paciente.id y rec_obrasoc.id
--
CREATE TABLE `sist_empadronamiento_said` (
  `id_empadronamiento` INT(11) NOT NULL AUTO_INCREMENT,
  `id_obra_social` INT(11) NOT NULL COMMENT 'FK a rec_obrasoc.id',
  `id_paciente` INT(11) NOT NULL COMMENT 'FK a rec_paciente.id',
  `id_proveedor_solicitante` INT(11) NOT NULL COMMENT 'FK a sist_proveedores',
  `numero_solicitud` VARCHAR(100) NOT NULL UNIQUE COMMENT 'Número único de solicitud generado',

  -- Estado de la solicitud
  `estado` ENUM(
    'BORRADOR',
    'ENVIADO',
    'EN_REVISION',
    'OBSERVADO',
    'APROBADO',
    'RECHAZADO',
    'CANCELADO'
  ) DEFAULT 'BORRADOR',
  `fecha_envio` DATETIME DEFAULT NULL,
  `fecha_revision` DATETIME DEFAULT NULL,
  `fecha_resolucion` DATETIME DEFAULT NULL,

  -- Certificado de discapacidad
  `cud_numero` VARCHAR(100) DEFAULT NULL COMMENT 'Número de Certificado Único de Discapacidad',
  `cud_fecha_vencimiento` DATE DEFAULT NULL,
  `cud_plazo_validez` VARCHAR(100) DEFAULT NULL,
  `orientacion_prestacional` TEXT DEFAULT NULL,

  -- Documentación adjunta (flags)
  `doc_cud_adjunto` TINYINT(1) DEFAULT 0,
  `doc_indicacion_tratamiento` TINYINT(1) DEFAULT 0,
  `doc_historia_clinica` TINYINT(1) DEFAULT 0,
  `doc_acta_acuerdo` TINYINT(1) DEFAULT 0,
  `doc_fps_formulario` TINYINT(1) DEFAULT 0,
  `doc_formulario_fim` TINYINT(1) DEFAULT 0,

  -- Observaciones generales
  `observaciones` TEXT DEFAULT NULL,
  `observaciones_auditor` TEXT DEFAULT NULL,
  `motivo_rechazo` TEXT DEFAULT NULL,

  -- Auditoría
  `id_auditor_asignado` INT(11) DEFAULT NULL,
  `id_auditor_resolucion` INT(11) DEFAULT NULL,

  -- Control
  `activo` TINYINT(1) DEFAULT 1,
  `fecha_alta` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `fecha_modificacion` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id_empadronamiento`),
  UNIQUE KEY `uk_numero_solicitud` (`numero_solicitud`),
  INDEX idx_paciente (`id_paciente`),
  INDEX idx_proveedor (`id_proveedor_solicitante`),
  INDEX idx_estado (`estado`),
  INDEX idx_fecha_envio (`fecha_envio`),
  INDEX idx_auditor_asignado (`id_auditor_asignado`),
  CONSTRAINT `fk_empadronamiento_obra_social` FOREIGN KEY (`id_obra_social`) REFERENCES `rec_obrasoc` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_empadronamiento_paciente` FOREIGN KEY (`id_paciente`) REFERENCES `rec_paciente` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_empadronamiento_proveedor` FOREIGN KEY (`id_proveedor_solicitante`) REFERENCES `sist_proveedores` (`id_proveedor`),
  CONSTRAINT `fk_empadronamiento_auditor_asignado` FOREIGN KEY (`id_auditor_asignado`) REFERENCES `sist_auditores` (`id_auditor`),
  CONSTRAINT `fk_empadronamiento_auditor_resolucion` FOREIGN KEY (`id_auditor_resolucion`) REFERENCES `sist_auditores` (`id_auditor`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Formularios de empadronamiento SAID';

--
-- Tabla: sist_empadronamiento_prestador_institucional (DII)
-- Descripción: Datos del prestador institucional (Agrupador DII)
--
CREATE TABLE `sist_empadronamiento_prestador_institucional` (
  `id_prestador_institucional` INT(11) NOT NULL AUTO_INCREMENT,
  `id_empadronamiento` INT(11) NOT NULL,
  `id_proveedor` INT(11) DEFAULT NULL COMMENT 'Si el prestador está registrado en el sistema',

  -- Datos del prestador
  `razon_social` VARCHAR(255) NOT NULL,
  `cuit` VARCHAR(13) NOT NULL,
  `direccion` TEXT DEFAULT NULL,
  `localidad` VARCHAR(150) DEFAULT NULL,
  `responsable_nombre` VARCHAR(200) DEFAULT NULL,
  `responsable_apellido` VARCHAR(200) DEFAULT NULL,
  `telefono` VARCHAR(50) DEFAULT NULL,
  `email` VARCHAR(255) DEFAULT NULL,
  `fecha_inicio_prestacion` DATE DEFAULT NULL,

  `activo` TINYINT(1) DEFAULT 1,
  `fecha_alta` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `fecha_modificacion` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id_prestador_institucional`),
  INDEX idx_empadronamiento (`id_empadronamiento`),
  INDEX idx_cuit (`cuit`),
  CONSTRAINT `fk_prest_inst_empadronamiento` FOREIGN KEY (`id_empadronamiento`) REFERENCES `sist_empadronamiento_said` (`id_empadronamiento`) ON DELETE CASCADE,
  CONSTRAINT `fk_prest_inst_proveedor` FOREIGN KEY (`id_proveedor`) REFERENCES `sist_proveedores` (`id_proveedor`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Prestadores institucionales DII';

--
-- Tabla: sist_empadronamiento_prestador_individual (DIS)
-- Descripción: Datos del prestador individual (Agrupador DIS)
--
CREATE TABLE `sist_empadronamiento_prestador_individual` (
  `id_prestador_individual` INT(11) NOT NULL AUTO_INCREMENT,
  `id_empadronamiento` INT(11) NOT NULL,
  `id_proveedor` INT(11) DEFAULT NULL,

  -- Datos del prestador
  `razon_social` VARCHAR(255) NOT NULL,
  `cuit` VARCHAR(13) NOT NULL,
  `direccion_atencion` TEXT DEFAULT NULL COMMENT 'Dirección real de atención del afiliado',
  `localidad` VARCHAR(150) DEFAULT NULL,
  `telefono_1` VARCHAR(50) DEFAULT NULL,
  `telefono_2` VARCHAR(50) DEFAULT NULL,
  `email` VARCHAR(255) DEFAULT NULL,
  `fecha_inicio_prestacion` DATE DEFAULT NULL,

  `activo` TINYINT(1) DEFAULT 1,
  `fecha_alta` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `fecha_modificacion` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id_prestador_individual`),
  INDEX idx_empadronamiento (`id_empadronamiento`),
  INDEX idx_cuit (`cuit`),
  CONSTRAINT `fk_prest_ind_empadronamiento` FOREIGN KEY (`id_empadronamiento`) REFERENCES `sist_empadronamiento_said` (`id_empadronamiento`) ON DELETE CASCADE,
  CONSTRAINT `fk_prest_ind_proveedor` FOREIGN KEY (`id_proveedor`) REFERENCES `sist_proveedores` (`id_proveedor`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Prestadores individuales DIS';

--
-- Tabla: sist_empadronamiento_prestador_transporte (TRD)
-- Descripción: Datos del prestador de transporte (Agrupador TRD)
--
CREATE TABLE `sist_empadronamiento_prestador_transporte` (
  `id_prestador_transporte` INT(11) NOT NULL AUTO_INCREMENT,
  `id_empadronamiento` INT(11) NOT NULL,
  `id_proveedor` INT(11) DEFAULT NULL,

  -- Datos del prestador
  `razon_social` VARCHAR(255) NOT NULL,
  `cuit` VARCHAR(13) NOT NULL,
  `fecha_vencimiento_rugepresa` DATE DEFAULT NULL,
  `cantidad_vehiculos_autorizados` INT(11) DEFAULT NULL,
  `direccion` TEXT DEFAULT NULL,
  `localidad` VARCHAR(150) DEFAULT NULL,
  `telefono_1` VARCHAR(50) DEFAULT NULL,
  `telefono_2` VARCHAR(50) DEFAULT NULL,
  `email` VARCHAR(255) DEFAULT NULL,
  `fecha_inicio_prestacion` DATE DEFAULT NULL,

  `activo` TINYINT(1) DEFAULT 1,
  `fecha_alta` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `fecha_modificacion` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id_prestador_transporte`),
  INDEX idx_empadronamiento (`id_empadronamiento`),
  INDEX idx_cuit (`cuit`),
  CONSTRAINT `fk_prest_transp_empadronamiento` FOREIGN KEY (`id_empadronamiento`) REFERENCES `sist_empadronamiento_said` (`id_empadronamiento`) ON DELETE CASCADE,
  CONSTRAINT `fk_prest_transp_proveedor` FOREIGN KEY (`id_proveedor`) REFERENCES `sist_proveedores` (`id_proveedor`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Prestadores de transporte TRD';

--
-- Tabla: sist_empadronamiento_prestacion
-- Descripción: Prestaciones solicitadas en el empadronamiento
--
CREATE TABLE `sist_empadronamiento_prestacion` (
  `id_prestacion_empadronamiento` INT(11) NOT NULL AUTO_INCREMENT,
  `id_empadronamiento` INT(11) NOT NULL,
  `tipo_agrupador` ENUM('DII', 'DIS', 'TRD') NOT NULL COMMENT 'Tipo de agrupador',
  `id_prestador_institucional` INT(11) DEFAULT NULL,
  `id_prestador_individual` INT(11) DEFAULT NULL,
  `id_prestador_transporte` INT(11) DEFAULT NULL,

  -- Datos de la prestación
  `prestacion_descripcion` VARCHAR(500) NOT NULL,
  `codigo_prestacion` VARCHAR(100) DEFAULT NULL,
  `mes_inicio` VARCHAR(20) DEFAULT NULL COMMENT 'Mes de inicio de la prestación',
  `frecuencia_mensual` VARCHAR(100) DEFAULT NULL COMMENT 'Frecuencia mensual de la prestación',

  -- Autorización
  `codigo_autorizado` VARCHAR(100) DEFAULT NULL,
  `estado_autorizacion` ENUM('PENDIENTE', 'APROBADO', 'RECHAZADO') DEFAULT 'PENDIENTE',
  `fecha_autorizacion` DATETIME DEFAULT NULL,
  `observaciones` TEXT DEFAULT NULL,

  `activo` TINYINT(1) DEFAULT 1,
  `fecha_alta` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `fecha_modificacion` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id_prestacion_empadronamiento`),
  INDEX idx_empadronamiento (`id_empadronamiento`),
  INDEX idx_tipo_agrupador (`tipo_agrupador`),
  INDEX idx_codigo_prestacion (`codigo_prestacion`),
  CONSTRAINT `fk_prestacion_empadronamiento` FOREIGN KEY (`id_empadronamiento`) REFERENCES `sist_empadronamiento_said` (`id_empadronamiento`) ON DELETE CASCADE,
  CONSTRAINT `fk_prestacion_prest_inst` FOREIGN KEY (`id_prestador_institucional`) REFERENCES `sist_empadronamiento_prestador_institucional` (`id_prestador_institucional`),
  CONSTRAINT `fk_prestacion_prest_ind` FOREIGN KEY (`id_prestador_individual`) REFERENCES `sist_empadronamiento_prestador_individual` (`id_prestador_individual`),
  CONSTRAINT `fk_prestacion_prest_transp` FOREIGN KEY (`id_prestador_transporte`) REFERENCES `sist_empadronamiento_prestador_transporte` (`id_prestador_transporte`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Prestaciones solicitadas';

--
-- Tabla: sist_empadronamiento_transporte_detalle
-- Descripción: Detalles de los recorridos de transporte
--
CREATE TABLE `sist_empadronamiento_transporte_detalle` (
  `id_transporte_detalle` INT(11) NOT NULL AUTO_INCREMENT,
  `id_prestador_transporte` INT(11) NOT NULL,
  `id_empadronamiento` INT(11) NOT NULL,

  `domicilio_afiliado` TEXT DEFAULT NULL,
  `domicilio_prestacion` TEXT DEFAULT NULL,
  `nombre_institucion` VARCHAR(255) DEFAULT NULL,
  `dias_semana` VARCHAR(200) DEFAULT NULL COMMENT 'Ej: Lunes, Miércoles, Viernes',
  `horarios` VARCHAR(200) DEFAULT NULL,
  `dependencia` ENUM('SI', 'NO') DEFAULT 'NO' COMMENT 'Si requiere acompañante',
  `cantidad_km` DECIMAL(10,2) DEFAULT NULL,
  `cantidad_km_autorizados` DECIMAL(10,2) DEFAULT NULL,

  `activo` TINYINT(1) DEFAULT 1,
  `fecha_alta` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `fecha_modificacion` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id_transporte_detalle`),
  INDEX idx_prestador_transporte (`id_prestador_transporte`),
  INDEX idx_empadronamiento (`id_empadronamiento`),
  CONSTRAINT `fk_transp_det_prestador` FOREIGN KEY (`id_prestador_transporte`) REFERENCES `sist_empadronamiento_prestador_transporte` (`id_prestador_transporte`) ON DELETE CASCADE,
  CONSTRAINT `fk_transp_det_empadronamiento` FOREIGN KEY (`id_empadronamiento`) REFERENCES `sist_empadronamiento_said` (`id_empadronamiento`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Detalles de transporte';

--
-- Tabla: sist_empadronamiento_documentos
-- Descripción: Archivos adjuntos al empadronamiento
--
CREATE TABLE `sist_empadronamiento_documentos` (
  `id_documento` INT(11) NOT NULL AUTO_INCREMENT,
  `id_empadronamiento` INT(11) NOT NULL,
  `tipo_documento` ENUM(
    'CUD',
    'INDICACION_TRATAMIENTO',
    'HISTORIA_CLINICA',
    'ACTA_ACUERDO',
    'FPS_FORMULARIO',
    'FORMULARIO_FIM',
    'OTRO'
  ) NOT NULL,
  `nombre_archivo` VARCHAR(500) NOT NULL,
  `ruta_archivo` VARCHAR(1000) NOT NULL,
  `mime_type` VARCHAR(100) DEFAULT NULL,
  `tamano_bytes` BIGINT(20) DEFAULT NULL,
  `descripcion` TEXT DEFAULT NULL,
  `id_usuario_subida` INT(11) DEFAULT NULL,
  `fecha_subida` DATETIME DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (`id_documento`),
  INDEX idx_empadronamiento (`id_empadronamiento`),
  INDEX idx_tipo_documento (`tipo_documento`),
  CONSTRAINT `fk_documento_empadronamiento` FOREIGN KEY (`id_empadronamiento`) REFERENCES `sist_empadronamiento_said` (`id_empadronamiento`) ON DELETE CASCADE,
  CONSTRAINT `fk_documento_usuario` FOREIGN KEY (`id_usuario_subida`) REFERENCES `sist_usuarios` (`id_usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Documentos adjuntos al empadronamiento';

COMMIT;
