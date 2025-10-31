import bcrypt from 'bcrypt';

/**
 * Script para generar hash de password
 * Uso: node scripts/hashPassword.js [password]
 */

const password = process.argv[2] || 'Admin123!';

console.log('\n🔐 Generando hash de password...\n');
console.log(`Password: ${password}`);

bcrypt.hash(password, 10, (err, hash) => {
  if (err) {
    console.error('Error al generar hash:', err);
    process.exit(1);
  }

  console.log(`\nHash generado:\n${hash}\n`);
  console.log('📝 Usa este hash en la base de datos para el campo password_hash\n');
  console.log('SQL Update:');
  console.log(`UPDATE sist_usuarios SET password_hash = '${hash}' WHERE username = 'admin';\n`);

  process.exit(0);
});
