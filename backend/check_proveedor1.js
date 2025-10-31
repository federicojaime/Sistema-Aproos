import pool from './src/config/database.js';

async function checkProveedor() {
  try {
    // Buscar el usuario proveedor1
    const [users] = await pool.execute(
      'SELECT id_usuario, username, nombre, apellido FROM sist_usuarios WHERE username = ?',
      ['proveedor1']
    );

    if (users.length === 0) {
      console.log('❌ Usuario proveedor1 no encontrado');
      process.exit(1);
    }

    const userId = users[0].id_usuario;
    console.log('👤 Usuario encontrado:', users[0]);

    // Verificar si existe en sist_proveedores
    const [proveedores] = await pool.execute(
      'SELECT * FROM sist_proveedores WHERE id_usuario = ?',
      [userId]
    );

    console.log('\n📦 Registro en sist_proveedores:');
    if (proveedores.length > 0) {
      console.log('✅ SÍ EXISTE:', proveedores[0]);
    } else {
      console.log('❌ NO EXISTE - Este es el problema!');
    }

    // Verificar si existe en prestadores
    const [prestDII] = await pool.execute(
      'SELECT * FROM sist_proveedores_prestador_dii WHERE id_usuario = ?',
      [userId]
    );
    const [prestDIS] = await pool.execute(
      'SELECT * FROM sist_proveedores_prestador_dis WHERE id_usuario = ?',
      [userId]
    );
    const [prestTRD] = await pool.execute(
      'SELECT * FROM sist_proveedores_prestador_trd WHERE id_usuario = ?',
      [userId]
    );

    console.log('\n🏥 Prestadores:');
    console.log('  DII:', prestDII.length > 0 ? '✅ SÍ' : '❌ NO');
    console.log('  DIS:', prestDIS.length > 0 ? '✅ SÍ' : '❌ NO');
    console.log('  TRD:', prestTRD.length > 0 ? '✅ SÍ' : '❌ NO');

    if (prestDII.length > 0) {
      console.log('\n📋 Datos DII:', prestDII[0]);
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkProveedor();
