const token = "dummy";

async function test() {
  const loginRes = await fetch('http://localhost:3000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'team@property.com', password: 'Password@123' })
  });
  const loginData = await loginRes.json();
  console.log("LOGIN:", loginData);

  if (!loginData.token) return;

  const dealsRes = await fetch('http://localhost:3000/api/v1/crm/deals', {
    headers: { 'Authorization': `Bearer ${loginData.token}` }
  });
  const dealsData = await dealsRes.json();
  console.log("DEALS:", dealsData);

  if (!dealsData.data || dealsData.data.length === 0) return;

  const dealId = dealsData.data[0].id;
  const dealRes = await fetch(`http://localhost:3000/api/v1/crm/deals/${dealId}`, {
    headers: { 'Authorization': `Bearer ${loginData.token}` }
  });
  const dealData = await dealRes.json();
  console.log("DEAL DETAILS:", dealData);
}

test();
