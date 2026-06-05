const http = require('http');

async function run() {
  // 1. Register a user to get a cookie
  console.log('Registering user...');
  const regRes = await fetch('http://localhost:3000/api/v1/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName: 'Test',
      lastName: 'User',
      email: 'test' + Date.now() + '@example.com',
      password: 'password123',
      role: 'seller'
    })
  });
  
  const regData = await regRes.json();
  console.log('Register response:', regData);
  
  if (!regData.success) {
    console.log('Registration failed. Exiting.');
    return;
  }
  
  const token = regData.token;
  const cookie = regRes.headers.get('set-cookie') || `token=${token}`;
  
  console.log('Cookie:', cookie);
  
  // 2. Add property
  console.log('Adding property...');
  const addRes = await fetch('http://localhost:3000/api/v1/user/properties', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': cookie,
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      title: "Test Villa",
      location: "Ranchi",
      price: "5000000",
      listingType: "villa",
      area: "2000",
      beds: "4",
      baths: "3",
      imageUrl: "",
      imageUrls: [],
      description: "Test description"
    })
  });
  
  const addData = await addRes.json();
  console.log('Add Property response status:', addRes.status);
  console.log('Add Property response data:', addData);
  
  // 3. Get properties
  console.log('Getting properties...');
  const getRes = await fetch('http://localhost:3000/api/v1/user/properties', {
    method: 'GET',
    headers: {
      'Cookie': cookie,
      'Authorization': `Bearer ${token}`
    }
  });
  
  const getData = await getRes.json();
  console.log('Get Properties response:', getData);
}

run();
