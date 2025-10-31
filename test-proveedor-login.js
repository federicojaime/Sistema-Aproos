// Test proveedor login
const http = require('http');

const data = JSON.stringify({
  username: 'proveedor1',
  password: 'Proveedor123!'
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  let body = '';

  res.on('data', (chunk) => {
    body += chunk;
  });

  res.on('end', () => {
    console.log('Status:', res.statusCode);

    try {
      const json = JSON.parse(body);
      if (json.success) {
        console.log('\n✅ LOGIN PROVEEDOR EXITOSO!');
        console.log('\nDatos del usuario:');
        console.log('  Usuario:', json.data.user.username);
        console.log('  Nombre:', json.data.user.nombre, json.data.user.apellido);
        console.log('  Roles:', json.data.user.roles);
        console.log('  Permisos:', json.data.user.permissions.length, 'permisos');
        console.log('\nPermisos principales:');
        const importantPerms = json.data.user.permissions.filter(p =>
          p.includes('SOLICITUD') || p.includes('PACIENTE')
        );
        importantPerms.forEach(p => console.log('    -', p));
      } else {
        console.log('\n❌ LOGIN FALLIDO:', json.message);
      }
    } catch (e) {
      console.log('Error:', body);
    }
  });
});

req.on('error', (error) => {
  console.error('Error:', error);
});

req.write(data);
req.end();
