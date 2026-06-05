const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const admin = await prisma.user.findFirst({ where: { role: 'admin' } });
  if (!admin) {
    console.log('No admin found');
    return;
  }
  console.log('Found admin:', admin.email);

  const loginRes = await fetch('http://localhost:3000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: admin.email, password: 'password123' })
  });
  
  const loginData = await loginRes.json();
  const token = loginData.data?.token;
  if (!token) {
    console.log('Login failed:', loginData);
    return;
  }
  
  console.log('Logged in successfully!');

  const listRes = await fetch('http://localhost:3000/api/v1/admin/govt-services', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const data = await listRes.json();
  
  if (data.data?.length > 0) {
    const id = data.data[0].id;
    console.log('Deleting ID:', id);
    const delRes = await fetch('http://localhost:3000/api/v1/admin/govt-services/' + id, {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + token }
    });
    console.log('Delete status:', delRes.status);
    console.log('Delete response:', await delRes.json());
  } else {
    console.log('No govt services to delete');
  }
}

run().catch(console.error).finally(() => prisma.$disconnect());
