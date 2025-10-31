import pool from './src/config/database.js';

async function fixProveedor1() {
  try {
    const userId = 2; // proveedor1

    // Verificar si ya existe
    const [existing] = await pool.execute(
      'SELECT * FROM sist_proveedores WHERE id_usuario = ?',
      [userId]
    );

    if (existing.length > 0) {
      console.log('✅ El proveedor ya existe, no se necesita crear');
      process.exit(0);
    }

    // Obtener datos del usuario
    const [users] = await pool.execute(
      'SELECT * FROM sist_usuarios WHERE id_usuario = ?',
      [userId]
    );

    if (users.length === 0) {
      console.log('❌ Usuario no encontrado');
      process.exit(1);
    }

    const user = users[0];

    // Obtener datos del prestador DII para completar la info
    const [prestDII] = await pool.execute(
      'SELECT * FROM sist_proveedores_prestador_dii WHERE id_usuario = ?',
      [userId]
    );

    const razonSocial = prestDII.length > 0 ? prestDII[0].razon_social : `${user.apellido}, ${user.nombre}`;
    const cuit = prestDII.length > 0 ? prestDII[0].cuit : user.dni || '00-00000000-0';
    const direccion = prestDII.length > 0 ? prestDII[0].direccion : '';
    const ciudad = prestDII.length > 0 ? prestDII[0].localidad : '';
    const telefono = prestDII.length > 0 ? prestDII[0].telefono : user.telefono || '';
    const email = prestDII.length > 0 ? prestDII[0].email : user.email;
    const idObraSocial = user.id_obra_social || 1; // Usar la obra social del usuario o 1 por defecto

    // Crear el registro en sist_proveedores
    const [result] = await pool.execute(
      `INSERT INTO sist_proveedores
       (id_usuario, id_obra_social, razon_social, cuit, direccion, ciudad, telefono, email_comercial, habilitado, fecha_alta)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, NOW())`,
      [userId, idObraSocial, razonSocial, cuit, direccion, ciudad, telefono, email]
    );

    console.log('✅ Registro creado en sist_proveedores:');
    console.log({
      id_proveedor: result.insertId,
      id_usuario: userId,
      id_obra_social: idObraSocial,
      razon_social: razonSocial,
      cuit: cuit,
      direccion: direccion,
      ciudad: ciudad,
      telefono: telefono,
      email_comercial: email
    });

    // Verificar que ahora sí se puede obtener la info
    const [verify] = await pool.execute(
      'SELECT * FROM sist_proveedores WHERE id_usuario = ?',
      [userId]
    );

    if (verify.length > 0) {
      console.log('\n✅ Verificación exitosa - El proveedor ahora existe en la base de datos');
      console.log('🔄 Ahora haz logout y login de nuevo para que se carguen los datos');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

fixProveedor1();
