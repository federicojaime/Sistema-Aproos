// Test login script
const http = require('http');

const data = JSON.stringify({
  username: 'admin',
  password: 'Admin123!'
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
    console.log('Response:', body);

    try {
      const json = JSON.parse(body);
      if (json.success) {
        console.log('\n✅ LOGIN EXITOSO!');
        console.log('Token:', json.data.accessToken.substring(0, 50) + '...');
      } else {
        console.log('\n❌ LOGIN FALLIDO:', json.message);
      }
    } catch (e) {
      console.log('Error parsing:', e.message);
    }
  });
});

req.on('error', (error) => {
  console.error('Error:', error);
});

req.write(data);
req.end();
