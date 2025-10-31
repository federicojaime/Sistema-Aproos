import pool from './src/config/database.js';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function createNotificacionesTable() {
  try {
    console.log('📋 Creando tabla de notificaciones...');

    const sqlFile = join(__dirname, 'create_notificaciones_table.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');

    // Dividir las queries por punto y coma
    const queries = sql
      .split(';')
      .map(q => q.trim())
      .filter(q => q.length > 0);

    for (const query of queries) {
      await pool.execute(query);
    }

    console.log('✅ Tabla sist_notificaciones creada exitosamente');
    console.log('✅ Notificaciones de ejemplo insertadas');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error al crear tabla de notificaciones:', error.message);
    process.exit(1);
  }
}

createNotificacionesTable();
