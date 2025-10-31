import mysql from 'mysql2/promise';
import fs from 'fs';
import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

async function ejecutarSQL() {
  let connection;
  try {
    // Conectar a la base de datos
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      multipleStatements: true
    });

    console.log('Conectado a la base de datos');

    // Leer el archivo SQL
    const sql = fs.readFileSync('create_proveedores_prestadores.sql', 'utf8');

    // Ejecutar el SQL
    await connection.query(sql);

    console.log('✅ Tablas de prestadores de proveedores creadas exitosamente');
    console.log('  - sist_proveedores_prestador_dii');
    console.log('  - sist_proveedores_prestador_dis');
    console.log('  - sist_proveedores_prestador_trd');

  } catch (error) {
    console.error('❌ Error al ejecutar SQL:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

ejecutarSQL();
