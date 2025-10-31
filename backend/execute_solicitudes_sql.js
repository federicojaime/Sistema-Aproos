import mysql from 'mysql2/promise';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const connection = await mysql.createConnection({
  host: 'srv1597.hstgr.io',
  port: 3306,
  user: 'u565673608_AltaLuna',
  password: '/?t0Awn@7T',
  database: 'u565673608_AltaLuna',
  multipleStatements: true
});

try {
  console.log('✅ Conectado a MySQL');

  const sql = fs.readFileSync(join(__dirname, 'create_solicitudes_said.sql'), 'utf8');

  await connection.query(sql);

  console.log('✅ Tablas de solicitudes SAID creadas exitosamente');
  console.log('');
  console.log('Tablas creadas:');
  console.log('  - sist_solicitudes_said');
  console.log('  - sist_solicitudes_prestadores_dii');
  console.log('  - sist_solicitudes_prestadores_dis');
  console.log('  - sist_solicitudes_prestadores_trd');
  console.log('  - sist_solicitudes_rutas_transporte');
  console.log('  - sist_solicitudes_prestaciones');
  console.log('  - sist_solicitudes_archivos');
  console.log('  - sist_solicitudes_historial');

} catch (error) {
  console.error('❌ Error:', error);
} finally {
  await connection.end();
}
