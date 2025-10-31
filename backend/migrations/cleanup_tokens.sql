-- =====================================================
-- LIMPIEZA - Eliminar tablas de tokens si existen
-- =====================================================

-- Eliminar tablas en orden inverso (por las foreign keys)
DROP TABLE IF EXISTS sist_historial_consumo_prestaciones;
DROP TABLE IF EXISTS sist_notificaciones_prestaciones;
DROP TABLE IF EXISTS sist_tokens_prestaciones;

-- Eliminar vista
DROP VIEW IF EXISTS vista_prestaciones_consumo;

-- Eliminar procedimiento
DROP PROCEDURE IF EXISTS sp_limpiar_tokens_expirados;

-- Verificar limpieza
SELECT 'Limpieza completada' as status;

-- =====================================================
-- FIN DEL SCRIPT DE LIMPIEZA
-- =====================================================
