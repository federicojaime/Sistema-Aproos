-- ============================================
-- SISTEMA DE GESTIÓN DE AUDITORÍA - APROOS
-- Integrado con sistema de recetas existente
-- Todas las tablas nuevas con prefijo: sist_
-- ============================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- ============================================
-- NOTA: Este sistema reutiliza tablas existentes:
-- - rec_paciente (pacientes)
-- - rec_obrasoc (obras sociales)
-- ============================================

-- ============================================
-- SISTEMA DE USUARIOS, ROLES Y PERMISOS
-- ============================================

--
-- Tabla: sist_roles
-- Descripción: Roles del sistema de auditoría
--
CREATE TABLE `sist_roles` (
  `id_rol` INT(11) NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(50) NOT NULL UNIQUE COMMENT 'Nombre del rol (ej: ADMIN, AUDITOR, PROVEEDOR)',
  `descripcion` TEXT DEFAULT NULL,
  `nivel_acceso` INT(11) DEFAULT 1 COMMENT 'Nivel jerárquico: 1=bajo, 10=alto',
  `activo` TINYINT(1) DEFAULT 1,
  `fecha_alta` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_rol`),
  INDEX idx_nombre (`nombre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Roles del sistema';

--
-- Tabla: sist_permisos
-- Descripción: Permisos granulares del sistema
--
CREATE TABLE `sist_permisos` (
  `id_permiso` INT(11) NOT NULL AUTO_INCREMENT,
  `codigo` VARCHAR(100) NOT NULL UNIQUE COMMENT 'Código del permiso (ej: SOLICITUD_CREATE, SOLICITUD_APPROVE)',
  `nombre` VARCHAR(100) NOT NULL,
  `descripcion` TEXT DEFAULT NULL,
  `modulo` VARCHAR(50) NOT NULL COMMENT 'Módulo al que pertenece (ej: SOLICITUDES, USUARIOS, REPORTES)',
  `activo` TINYINT(1) DEFAULT 1,
  `fecha_alta` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_permiso`),
  INDEX idx_codigo (`codigo`),
  INDEX idx_modulo (`modulo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Permisos del sistema';

--
-- Tabla: sist_rol_permisos
-- Descripción: Relación entre roles y permisos
--
CREATE TABLE `sist_rol_permisos` (
  `id_rol_permiso` INT(11) NOT NULL AUTO_INCREMENT,
  `id_rol` INT(11) NOT NULL,
  `id_permiso` INT(11) NOT NULL,
  `fecha_asignacion` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_rol_permiso`),
  UNIQUE KEY `uk_rol_permiso` (`id_rol`, `id_permiso`),
  CONSTRAINT `fk_rol_permisos_rol` FOREIGN KEY (`id_rol`) REFERENCES `sist_roles` (`id_rol`) ON DELETE CASCADE,
  CONSTRAINT `fk_rol_permisos_permiso` FOREIGN KEY (`id_permiso`) REFERENCES `sist_permisos` (`id_permiso`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Relación roles-permisos';

--
-- Tabla: sist_usuarios
-- Descripción: Usuarios del sistema (proveedores y auditores)
-- Nota: Se integra con rec_obrasoc existente
--
CREATE TABLE `sist_usuarios` (
  `id_usuario` INT(11) NOT NULL AUTO_INCREMENT,
  `id_obra_social` INT(11) NOT NULL COMMENT 'FK a rec_obrasoc',
  `username` VARCHAR(100) NOT NULL UNIQUE COMMENT 'Usuario para login',
  `email` VARCHAR(255) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL COMMENT 'Hash bcrypt del password',
  `nombre` VARCHAR(100) NOT NULL,
  `apellido` VARCHAR(100) NOT NULL,
  `dni` VARCHAR(20) DEFAULT NULL,
  `telefono` VARCHAR(50) DEFAULT NULL,
  `activo` TINYINT(1) DEFAULT 1,
  `email_verificado` TINYINT(1) DEFAULT 0,
  `fecha_verificacion_email` DATETIME DEFAULT NULL,
  `token_verificacion` VARCHAR(255) DEFAULT NULL,
  `token_reset_password` VARCHAR(255) DEFAULT NULL,
  `token_reset_expiracion` DATETIME DEFAULT NULL,
  `ultimo_login` DATETIME DEFAULT NULL,
  `intentos_login_fallidos` INT(11) DEFAULT 0,
  `fecha_bloqueo` DATETIME DEFAULT NULL,
  `fecha_alta` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `fecha_modificacion` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `creado_por` INT(11) DEFAULT NULL,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `uk_email` (`email`),
  INDEX idx_username (`username`),
  INDEX idx_obra_social (`id_obra_social`),
  INDEX idx_activo (`activo`),
  CONSTRAINT `fk_usuarios_obra_social` FOREIGN KEY (`id_obra_social`) REFERENCES `rec_obrasoc` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Usuarios del sistema';

--
-- Tabla: sist_usuario_roles
-- Descripción: Relación entre usuarios y roles (un usuario puede tener múltiples roles)
--
CREATE TABLE `sist_usuario_roles` (
  `id_usuario_rol` INT(11) NOT NULL AUTO_INCREMENT,
  `id_usuario` INT(11) NOT NULL,
  `id_rol` INT(11) NOT NULL,
  `fecha_asignacion` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `asignado_por` INT(11) DEFAULT NULL,
  PRIMARY KEY (`id_usuario_rol`),
  UNIQUE KEY `uk_usuario_rol` (`id_usuario`, `id_rol`),
  CONSTRAINT `fk_usuario_roles_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `sist_usuarios` (`id_usuario`) ON DELETE CASCADE,
  CONSTRAINT `fk_usuario_roles_rol` FOREIGN KEY (`id_rol`) REFERENCES `sist_roles` (`id_rol`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Relación usuarios-roles';

--
-- Tabla: sist_proveedores
-- Descripción: Información adicional específica de proveedores
--
CREATE TABLE `sist_proveedores` (
  `id_proveedor` INT(11) NOT NULL AUTO_INCREMENT,
  `id_usuario` INT(11) NOT NULL COMMENT 'Usuario asociado al proveedor',
  `id_obra_social` INT(11) NOT NULL COMMENT 'FK a rec_obrasoc',
  `razon_social` VARCHAR(255) NOT NULL,
  `nombre_fantasia` VARCHAR(255) DEFAULT NULL,
  `cuit` VARCHAR(13) NOT NULL,
  `tipo_proveedor` ENUM('FARMACIA', 'LABORATORIO', 'MEDICO', 'CENTRO_MEDICO', 'INSTITUCION_DII', 'PRESTADOR_DIS', 'TRANSPORTE_TRD', 'OTRO') DEFAULT 'FARMACIA',
  `direccion` TEXT DEFAULT NULL,
  `ciudad` VARCHAR(150) DEFAULT NULL,
  `provincia` VARCHAR(100) DEFAULT NULL,
  `codigo_postal` VARCHAR(20) DEFAULT NULL,
  `telefono` VARCHAR(50) DEFAULT NULL,
  `email_comercial` VARCHAR(255) DEFAULT NULL,
  `matricula` VARCHAR(100) DEFAULT NULL COMMENT 'Matrícula profesional si aplica',
  `habilitado` TINYINT(1) DEFAULT 1,
  `fecha_habilitacion` DATE DEFAULT NULL,
  `observaciones` TEXT DEFAULT NULL,
  `fecha_alta` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `fecha_modificacion` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_proveedor`),
  UNIQUE KEY `uk_usuario` (`id_usuario`),
  INDEX idx_obra_social (`id_obra_social`),
  INDEX idx_cuit (`cuit`),
  INDEX idx_habilitado (`habilitado`),
  CONSTRAINT `fk_proveedores_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `sist_usuarios` (`id_usuario`) ON DELETE CASCADE,
  CONSTRAINT `fk_proveedores_obra_social` FOREIGN KEY (`id_obra_social`) REFERENCES `rec_obrasoc` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Información de proveedores';

--
-- Tabla: sist_auditores
-- Descripción: Información adicional específica de auditores
--
CREATE TABLE `sist_auditores` (
  `id_auditor` INT(11) NOT NULL AUTO_INCREMENT,
  `id_usuario` INT(11) NOT NULL COMMENT 'Usuario asociado al auditor',
  `id_obra_social` INT(11) NOT NULL COMMENT 'FK a rec_obrasoc',
  `matricula_profesional` VARCHAR(100) DEFAULT NULL,
  `especialidad` VARCHAR(200) DEFAULT NULL,
  `area_auditoria` VARCHAR(100) DEFAULT NULL COMMENT 'Área específica de auditoría',
  `nivel_auditor` ENUM('JUNIOR', 'SENIOR', 'SUPERVISOR', 'JEFE') DEFAULT 'JUNIOR',
  `activo` TINYINT(1) DEFAULT 1,
  `fecha_alta` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `fecha_modificacion` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_auditor`),
  UNIQUE KEY `uk_usuario` (`id_usuario`),
  INDEX idx_obra_social (`id_obra_social`),
  INDEX idx_nivel (`nivel_auditor`),
  CONSTRAINT `fk_auditores_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `sist_usuarios` (`id_usuario`) ON DELETE CASCADE,
  CONSTRAINT `fk_auditores_obra_social` FOREIGN KEY (`id_obra_social`) REFERENCES `rec_obrasoc` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Información de auditores';

--
-- Tabla: sist_sesiones
-- Descripción: Control de sesiones activas
--
CREATE TABLE `sist_sesiones` (
  `id_sesion` INT(11) NOT NULL AUTO_INCREMENT,
  `id_usuario` INT(11) NOT NULL,
  `token` VARCHAR(500) NOT NULL UNIQUE,
  `refresh_token` VARCHAR(500) DEFAULT NULL,
  `ip_address` VARCHAR(45) DEFAULT NULL,
  `user_agent` TEXT DEFAULT NULL,
  `activo` TINYINT(1) DEFAULT 1,
  `fecha_creacion` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `fecha_expiracion` DATETIME NOT NULL,
  `fecha_ultimo_acceso` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_sesion`),
  INDEX idx_usuario (`id_usuario`),
  INDEX idx_token (`token`(255)),
  INDEX idx_activo (`activo`),
  CONSTRAINT `fk_sesiones_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `sist_usuarios` (`id_usuario`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Sesiones de usuarios';

--
-- Tabla: sist_auditoria_acciones
-- Descripción: Log de todas las acciones importantes del sistema
--
CREATE TABLE `sist_auditoria_acciones` (
  `id_auditoria` BIGINT(20) NOT NULL AUTO_INCREMENT,
  `id_usuario` INT(11) DEFAULT NULL,
  `id_obra_social` INT(11) DEFAULT NULL,
  `accion` VARCHAR(100) NOT NULL COMMENT 'Tipo de acción realizada',
  `modulo` VARCHAR(50) NOT NULL COMMENT 'Módulo donde se realizó la acción',
  `entidad_tipo` VARCHAR(50) DEFAULT NULL COMMENT 'Tipo de entidad afectada',
  `entidad_id` INT(11) DEFAULT NULL COMMENT 'ID de la entidad afectada',
  `descripcion` TEXT DEFAULT NULL,
  `datos_anteriores` JSON DEFAULT NULL COMMENT 'Datos antes del cambio',
  `datos_nuevos` JSON DEFAULT NULL COMMENT 'Datos después del cambio',
  `ip_address` VARCHAR(45) DEFAULT NULL,
  `user_agent` TEXT DEFAULT NULL,
  `fecha_accion` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_auditoria`),
  INDEX idx_usuario (`id_usuario`),
  INDEX idx_fecha (`fecha_accion`),
  INDEX idx_accion (`accion`),
  INDEX idx_modulo (`modulo`),
  CONSTRAINT `fk_auditoria_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `sist_usuarios` (`id_usuario`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Auditoría de acciones del sistema';

COMMIT;
