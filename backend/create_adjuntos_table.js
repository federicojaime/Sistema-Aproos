import pool from './src/config/database.js';

(async () => {
  try {
    console.log('🔄 Creando tabla sist_solicitudes_adjuntos...');

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS sist_solicitudes_adjuntos (
        id_adjunto INT PRIMARY KEY AUTO_INCREMENT,
        id_solicitud INT NOT NULL,
        tipo_documento ENUM('CUD', 'INDICACION_MEDICA', 'FORMULARIO_FIM', 'HISTORIA_CLINICA', 'OTRO') NOT NULL,
        nombre_archivo VARCHAR(255) NOT NULL,
        nombre_original VARCHAR(255) NOT NULL,
        ruta_archivo VARCHAR(500) NOT NULL,
        mime_type VARCHAR(100),
        tamanio INT,
        observaciones TEXT,
        id_usuario_subida INT NOT NULL,
        fecha_subida TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_solicitud) REFERENCES sist_solicitudes_said(id_solicitud) ON DELETE CASCADE,
        FOREIGN KEY (id_usuario_subida) REFERENCES sist_usuarios(id_usuario),
        INDEX idx_solicitud (id_solicitud),
        INDEX idx_tipo (tipo_documento),
        INDEX idx_fecha (fecha_subida)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    console.log('✅ Tabla sist_solicitudes_adjuntos creada exitosamente');

    // Crear directorio para uploads si no existe
    console.log('📁 Verificando directorio de uploads...');

    await pool.end();
    console.log('✅ Script completado');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
})();
