-- ============================================
-- SCRIPT MAESTRO DE INSTALACIÓN
-- Sistema de Gestión de Obras Sociales - APROOS
-- ============================================
--
-- INSTRUCCIONES:
-- 1. Crear primero la base de datos: CREATE DATABASE aproos_system;
-- 2. Seleccionar la base de datos: USE aproos_system;
-- 3. Ejecutar este script completo
--
-- O ejecutar cada archivo individual en orden:
-- source 01_init_database.sql
-- source 02_pacientes_empadronamiento.sql
-- source 03_notificaciones_historial.sql
-- source 04_seed_data.sql
-- ============================================

-- Crear base de datos si no existe
CREATE DATABASE IF NOT EXISTS `aproos_system`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `aproos_system`;

-- ============================================
-- Ejecutar scripts en orden
-- ============================================

-- Script 1: Estructura base - Usuarios, Roles, Obras Sociales
SOURCE 01_init_database.sql;

-- Script 2: Pacientes y Empadronamiento
SOURCE 02_pacientes_empadronamiento.sql;

-- Script 3: Notificaciones y Trazabilidad
SOURCE 03_notificaciones_historial.sql;

-- Script 4: Datos iniciales (Seeds)
SOURCE 04_seed_data.sql;

-- ============================================
-- Verificación de instalación
-- ============================================

SELECT '============================================' as '';
SELECT 'INSTALACIÓN COMPLETADA' as '';
SELECT '============================================' as '';
SELECT '' as '';

SELECT 'Tablas creadas:' as '';
SELECT COUNT(*) as total_tablas FROM information_schema.tables
WHERE table_schema = 'aproos_system';

SELECT '' as '';
SELECT 'Roles configurados:' as '';
SELECT COUNT(*) as total_roles FROM roles;

SELECT '' as '';
SELECT 'Permisos configurados:' as '';
SELECT COUNT(*) as total_permisos FROM permisos;

SELECT '' as '';
SELECT 'Obras sociales:' as '';
SELECT COUNT(*) as total_obras_sociales FROM obras_sociales;

SELECT '' as '';
SELECT 'Usuario administrador creado: admin / Admin123!' as '';
SELECT 'IMPORTANTE: Cambiar el password del administrador en el primer login' as '';
SELECT '' as '';
SELECT '============================================' as '';
