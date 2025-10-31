import pool from './src/config/database.js';

(async () => {
  try {
    console.log('🔍 Verificando estructura de rec_paciente...');

    const [rows] = await pool.execute('DESCRIBE rec_paciente');

    console.log('\n📋 Columnas de rec_paciente:');
    rows.forEach(row => {
      console.log(`  - ${row.Field} (${row.Type})`);
    });

    // Buscar columna de obra social
    const obraSocialColumn = rows.find(r =>
      r.Field.toLowerCase().includes('obra') ||
      r.Field.toLowerCase().includes('os')
    );

    if (obraSocialColumn) {
      console.log('\n✅ Columna de obra social encontrada:', obraSocialColumn.Field);
    } else {
      console.log('\n⚠️ No se encontró columna de obra social');
    }

    await pool.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
})();
