const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function get(pathname) {
  const res = await fetch(`${BASE_URL}${pathname}`);
  if (!res.ok) throw new Error(`GET ${pathname} failed (${res.status})`);
  return res.json();
}

(async () => {
  const health = await get('/health');
  if (health.status !== 'ok') throw new Error('Invalid health response');
  console.log('PASS: GET /health');

  const menu = await get('/api/coffee');
  if (!Array.isArray(menu)) throw new Error('Menu must be an array');
  console.log('PASS: GET /api/coffee');

  const bookings = await get('/api/coffee/bookings');
  if (!Array.isArray(bookings)) throw new Error('Bookings must be an array');
  console.log('PASS: GET /api/coffee/bookings');

  const orders = await get('/api/orders');
  if (!Array.isArray(orders)) throw new Error('Orders must be an array');
  console.log('PASS: GET /api/orders');

  // ส่งออเดอร์ที่ไม่ถูกต้อง ต้องถูกปฏิเสธ (4xx และไม่มีการบันทึกข้อมูลจริง)
  const bad = await fetch(`${BASE_URL}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customerName: '', items: [] }),
  });
  if (bad.ok || bad.status < 400 || bad.status >= 500) {
    throw new Error(`Invalid order should return 4xx, got ${bad.status}`);
  }
  console.log(`PASS: POST /api/orders (invalid) -> ${bad.status}`);

  console.log('All smoke tests passed');
})().catch((err) => {
  console.error('FAIL:', err.message);
  process.exit(1);
});