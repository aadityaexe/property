async function run() {
  const loginRes = await fetch('http://localhost:3000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@rajrealestate.com', password: 'password123' })
  });
  const loginData = await loginRes.json();
  const token = loginData.data?.token;
  console.log('Token:', token ? 'Got token' : 'No token');
  
  if (!token) {
    console.log('Login failed:', loginData);
    return;
  }

  const res = await fetch('http://localhost:3000/api/v1/admin/govt-services', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const data = await res.json();
  console.log('Services:', data.data?.length);
  
  if (data.data?.length > 0) {
    const id = data.data[0].id;
    console.log('Deleting ID:', id);
    const delRes = await fetch('http://localhost:3000/api/v1/admin/govt-services/' + id, {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + token }
    });
    console.log('Delete status:', delRes.status);
    const delData = await delRes.json();
    console.log('Delete response:', delData);
  } else {
    // Create one then delete
    const createRes = await fetch('http://localhost:3000/api/v1/admin/govt-services', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug: 'test-del', name: 'Test Del', description: 'desc', fee: 100, estimatedDays: 5, category: 'Test'
      })
    });
    const created = await createRes.json();
    console.log('Created:', created.data?.id);
    
    if (created.data?.id) {
        const delRes = await fetch('http://localhost:3000/api/v1/admin/govt-services/' + created.data.id, {
          method: 'DELETE',
          headers: { 'Authorization': 'Bearer ' + token }
        });
        console.log('Delete status:', delRes.status);
        console.log('Delete response:', await delRes.json());
    }
  }
}
run().catch(console.error);
