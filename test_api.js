const fetch = global.fetch || require('node-fetch');

async function test() {
  try {
    const registerResponse = await fetch('http://localhost:3000/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        email: 'testuser@example.com',
        password: 'Test1234',
        enrollmentNumber: 'ENR123',
        department: 'Computer Science',
        phone: '1234567890'
      })
    });

    console.log('register status:', registerResponse.status);
    console.log('register body:', await registerResponse.text());

    const loginResponse = await fetch('http://localhost:3000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'testuser@example.com',
        password: 'Test1234'
      })
    });

    console.log('login status:', loginResponse.status);
    console.log('login body:', await loginResponse.text());
  } catch (error) {
    console.error('error:', error);
  }
}

test();
