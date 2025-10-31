import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

async function fixExistingProvider() {
  let connection;
  try {
    // Conectar a la base de datos
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    console.log('Conectado a la base de datos');

    // Buscar todos los proveedores que no tienen datos de prestador
    const [proveedores] = await connection.query(`
      SELECT u.id_usuario, u.nombre, u.apellido, u.dni, u.email, u.telefono
      FROM sist_usuarios u
      INNER JOIN sist_usuario_roles ur ON u.id_usuario = ur.id_usuario
      INNER JOIN sist_roles r ON ur.id_rol = r.id_rol
      WHERE r.nombre IN ('PROVEEDOR', 'PROVEEDOR_ADMIN')
      AND NOT EXISTS (
        SELECT 1 FROM sist_proveedores_prestador_dii WHERE id_usuario = u.id_usuario
      )
    `);

    console.log(`\nEncontrados ${proveedores.length} proveedores sin datos de prestador\n`);

    for (const proveedor of proveedores) {
      console.log(`Procesando: ${proveedor.nombre} ${proveedor.apellido} (ID: ${proveedor.id_usuario})`);

      const razonSocial = `${proveedor.apellido}, ${proveedor.nombre}`;
      const cuit = proveedor.dni || '00-00000000-0';
      const direccion = '';
      const localidad = '';
      const email = proveedor.email;
      const telefono = proveedor.telefono || '';

      // Crear registro prestador DII
      await connection.query(`
        INSERT INTO sist_proveedores_prestador_dii
        (id_usuario, razon_social, cuit, direccion, localidad, responsable_nombre, telefono, email)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [proveedor.id_usuario, razonSocial, cuit, direccion, localidad, razonSocial, telefono, email]);

      // Crear registro prestador DIS
      await connection.query(`
        INSERT INTO sist_proveedores_prestador_dis
        (id_usuario, razon_social, cuit, direccion_atencion, localidad, telefono_1, telefono_2, email)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [proveedor.id_usuario, razonSocial, cuit, direccion, localidad, telefono, null, email]);

      // Crear registro prestador TRD
      await connection.query(`
        INSERT INTO sist_proveedores_prestador_trd
        (id_usuario, razon_social, cuit, direccion, localidad, telefono_1, telefono_2, email)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [proveedor.id_usuario, razonSocial, cuit, direccion, localidad, telefono, null, email]);

      console.log(`✅ Prestadores creados para ${proveedor.nombre} ${proveedor.apellido}`);
    }

    console.log(`\n✅ Proceso completado! ${proveedores.length} proveedores actualizados`);
    console.log('\n⚠️  IMPORTANTE: Los usuarios proveedores deben CERRAR SESIÓN y VOLVER A ENTRAR para ver los cambios');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

fixExistingProvider();
