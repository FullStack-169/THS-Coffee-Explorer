const API = '/api';
const REFRESH_MS = 5000;
const ORDER_FLOW = ['รอคิว', 'กำลังทำ', 'พร้อมรับ', 'รับแล้ว'];
const FINAL = ['รับแล้ว', 'ยกเลิก'];

document.addEventListener('DOMContentLoaded', () => {
  refreshAll();
  setInterval(refreshAll, REFRESH_MS);
});

function refreshAll() {
  loadOrders();
  loadBookings();
  loadMenu();
}

function addRow(tbody, cells) {
  const tr = document.createElement('tr');
  cells.forEach((c) => {
    const td = document.createElement('td');
    if (c instanceof Node) td.appendChild(c);
    else td.textContent = c ?? '-';
    tr.appendChild(td);
  });
  tbody.appendChild(tr);
}

function makeBadge(text) {
  const span = document.createElement('span');
  span.className = 'badge';
  span.textContent = text;
  return span;
}

function makeButton(label, onClick, { danger = false, disabled = false } = {}) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  if (danger) b.className = 'danger';
  b.disabled = disabled;
  b.addEventListener('click', onClick);
  return b;
}

async function patchStatus(url, status) {
  try {
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.message || 'อัปเดตไม่สำเร็จ');
    }
  } catch (err) {
    alert('ไม่สามารถเชื่อมต่อ Server ได้');
  }
  refreshAll();
}

async function loadOrders() {
  const tbody = document.getElementById('admin-orders');
  const res = await fetch(`${API}/orders`);
  if (!res.ok) return;
  const orders = await res.json();
  
  orders.sort((a, b) => FINAL.includes(a.status) - FINAL.includes(b.status) || a.queueNumber - b.queueNumber);

  orders.forEach((o) => {
    const items = o.items.map((i) => `${i.drinkName} × ${i.quantity}`).join(', ')
      + (o.takeaway ? ' (กลับบ้าน)' : '') + (o.note ? ` [${o.note}]` : '');
    const done = FINAL.includes(o.status);
    const idx = ORDER_FLOW.indexOf(o.status);

    const actions = document.createElement('div');
    if (!done) {
      const next = ORDER_FLOW[idx + 1];
      actions.appendChild(makeButton(`→ ${next}`, () => patchStatus(`${API}/orders/${o.id}/status`, next)));
      actions.appendChild(makeButton('ยกเลิก', () => patchStatus(`${API}/orders/${o.id}/status`, 'ยกเลิก'), { danger: true }));
    }
    addRow(tbody, [o.queueNumber, o.customerName, items, o.totalPrice, makeBadge(o.status), actions]);
  });
}

async function loadBookings() {
  const tbody = document.getElementById('admin-bookings');
  const res = await fetch(`${API}/coffee/bookings`);
  if (!res.ok) return;
  const bookings = await res.json();
  tbody.textContent = '';
  if (bookings.length === 0) return addRow(tbody, ['ยังไม่มีการจอง', '', '', '', '', '', '', '']);

  bookings.forEach((b) => {
    const actions = document.createElement('div');
    actions.appendChild(makeButton('ยืนยัน', () => patchStatus(`${API}/coffee/bookings/${b.id}/status`, 'ยืนยันแล้ว'), { disabled: b.status !== 'รอยืนยัน' }));
    actions.appendChild(makeButton('ยกเลิก', () => patchStatus(`${API}/coffee/bookings/${b.id}/status`, 'ยกเลิก'), { danger: true, disabled: b.status === 'ยกเลิก' }));
    addRow(tbody, [
      b.customerName, b.phone, (b.date || '-').replace('T', ' '), b.guests || 1,
      b.zone, b.note || '-', makeBadge(b.status || 'รอยืนยัน'), actions
    ]);
  });
}

async function loadMenu() {
  const tbody = document.getElementById('admin-menu');
  const res = await fetch(`${API}/coffee`);
  if (!res.ok) return;
  const menu = await res.json();
  tbody.textContent = '';
  menu.forEach((m) => {
    const available = m.status === 'พร้อมเสิร์ฟ';
    const toggle = makeButton(
      available ? 'ตั้งเป็นหมด' : 'ตั้งเป็นพร้อมเสิร์ฟ',
      () => patchStatus(`${API}/coffee/${m.id}/status`, available ? 'สินค้าหมดชั่วคราว' : 'พร้อมเสิร์ฟ')
    );
    addRow(tbody, [m.id, m.name, m.category, m.price, makeBadge(m.status), toggle]);
  });
}
