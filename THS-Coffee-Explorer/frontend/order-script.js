// ระบบสั่งกาแฟ: เมนู -> ตะกร้า -> ส่งออเดอร์ -> ติดตามคิว
const MENU_URL = '/api/coffee';
const ORDERS_URL = '/api/orders';
const QUEUE_REFRESH_MS = 5000;
const MY_QUEUE_KEY = 'myQueueNumbers';

const STATUS_CLASS_MAP = {
  รอคิว: 'queued',
  กำลังทำ: 'making',
  พร้อมรับ: 'ready',
  รับแล้ว: 'done',
  ยกเลิก: 'cancelled'
};

let menuItems = [];
const cart = new Map(); // menuId -> quantity

document.addEventListener('DOMContentLoaded', () => {
  loadMenuForOrder();
  loadQueue();
  setInterval(loadQueue, QUEUE_REFRESH_MS);
  const form = document.getElementById('orderForm');
  if (form) form.addEventListener('submit', submitOrder);
});

// ---------- เมนู ----------
async function loadMenuForOrder() {
  try {
    const res = await fetch(MENU_URL);
    if (!res.ok) throw new Error('โหลดเมนูไม่สำเร็จ');
    const data = await res.json();
    menuItems = Array.isArray(data) ? data : [];
    renderOrderMenu();
    renderCart();
  } catch (err) {
    console.error(err);
  }
}

function renderOrderMenu() {
  const box = document.getElementById('order-menu');
  if (!box) return;
  box.textContent = '';

  menuItems.forEach((item) => {
    const available = item.status === 'พร้อมเสิร์ฟ';
    const card = document.createElement('article');

    const title = document.createElement('h4');
    title.textContent = item.name;

    const info = document.createElement('p');
    info.textContent = `${item.category} · ${item.price} บาท`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = available ? 'เพิ่มลงตะกร้า' : 'หมดชั่วคราว';
    btn.disabled = !available;
    btn.addEventListener('click', () => changeQty(Number(item.id), 1));

    card.append(title, info, btn);
    box.appendChild(card);
  });
}

// ---------- ตะกร้า ----------
function changeQty(menuId, delta) {
  const id = Number(menuId);
  const next = (cart.get(id) || 0) + delta;
  if (next <= 0) cart.delete(id);
  else if (next <= 10) cart.set(id, next);
  renderCart();
}

function renderCart() {
  const list = document.getElementById('cart-list');
  const totalEl = document.getElementById('cart-total');
  if (!list || !totalEl) return;
  list.textContent = '';
  let total = 0;

  if (cart.size === 0) {
    const empty = document.createElement('li');
    empty.className = 'cart-empty';
    empty.textContent = 'ยังไม่มีสินค้าในตะกร้า';
    list.appendChild(empty);
  }

  cart.forEach((qty, menuId) => {
    const item = menuItems.find((m) => Number(m.id) === Number(menuId));
    if (!item) return;
    const price = Number(item.price) || 0;
    total += price * qty;

    const li = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = `${item.name} × ${qty} = ${price * qty} บาท`;

    const minus = document.createElement('button');
    minus.type = 'button';
    minus.textContent = '−';
    minus.addEventListener('click', () => changeQty(menuId, -1));

    const plus = document.createElement('button');
    plus.type = 'button';
    plus.textContent = '+';
    plus.addEventListener('click', () => changeQty(menuId, 1));

    li.append(name, minus, plus);
    list.appendChild(li);
  });

  totalEl.textContent = total;
}

// ---------- ส่งออเดอร์ ----------
async function submitOrder(e) {
  e.preventDefault();
  const nameInput = document.getElementById('order-name');
  const nameError = document.getElementById('orderNameError');
  const cartError = document.getElementById('cartError');
  const noteInput = document.getElementById('order-note');
  const takeawayInput = document.getElementById('order-takeaway');
  let isValid = true;

  if (!nameInput || nameInput.value.trim() === '') {
    if (nameError) nameError.textContent = 'กรุณากรอกชื่อผู้สั่ง';
    if (nameInput) nameInput.classList.add('invalid');
    isValid = false;
  } else {
    if (nameError) nameError.textContent = '';
    nameInput.classList.remove('invalid');
  }

  if (cart.size === 0) {
    if (cartError) cartError.textContent = 'กรุณาเลือกเมนูอย่างน้อย 1 รายการ';
    isValid = false;
  } else if (cartError) {
    cartError.textContent = '';
  }
  if (!isValid) return;

  const body = {
    customerName: nameInput.value.trim(),
    note: noteInput ? noteInput.value.trim() : '',
    takeaway: takeawayInput ? Boolean(takeawayInput.checked) : false,
    items: [...cart.entries()].map(([menuId, quantity]) => ({ menuId, quantity }))
  };

  try {
    const res = await fetch(ORDERS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (cartError) cartError.textContent = result.message || 'สั่งซื้อไม่สำเร็จ';
      return;
    }

    const created = result.data || result;
    showOrderResult(created);
    if (created && created.queueNumber != null) saveMyQueue(created.queueNumber);

    cart.clear();
    renderCart();
    e.currentTarget.reset();
    loadQueue();
  } catch (err) {
    console.error(err);
    if (cartError) cartError.textContent = 'ไม่สามารถเชื่อมต่อ Server ได้';
  }
}

function showOrderResult(order) {
  const box = document.getElementById('order-result');
  if (!box || !order) return;
  box.hidden = false;
  box.textContent = `สั่งสำเร็จ! คิวของคุณคือ ${order.queueNumber ?? '-'} (ยอดรวม ${order.totalPrice ?? 0} บาท)`;
}

// จำหมายเลขคิวของตัวเองไว้ในเบราว์เซอร์ เพื่อไฮไลต์ในตารางคิว
function getMyQueues() {
  try {
    const parsed = JSON.parse(localStorage.getItem(MY_QUEUE_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveMyQueue(queueNumber) {
  try {
    const next = [...getMyQueues(), queueNumber].slice(-10);
    localStorage.setItem(MY_QUEUE_KEY, JSON.stringify(next));
  } catch (err) {
    // ข้ามได้หากเบราว์เซอร์บล็อก localStorage
  }
}

// ---------- ตารางคิว ----------
async function loadQueue() {
  const tbody = document.getElementById('queue-table-body');
  if (!tbody) return;
  try {
    const res = await fetch(ORDERS_URL);
    if (!res.ok) throw new Error('โหลดคิวไม่สำเร็จ');
    const orders = await res.json();
    const list = Array.isArray(orders) ? orders : [];
    const active = list.filter((o) => o.status !== 'รับแล้ว' && o.status !== 'ยกเลิก');
    const mine = getMyQueues();

    tbody.textContent = '';
    if (active.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 4;
      td.textContent = 'ตอนนี้ยังไม่มีคิว';
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    active.forEach((o) => {
      const tr = document.createElement('tr');
      if (mine.includes(o.queueNumber)) tr.className = 'my-queue';

      const items = Array.isArray(o.items) ? o.items : [];
      const summary = items.map((i) => `${i.drinkName} × ${i.quantity}`).join(', ');

      [o.queueNumber, o.customerName, summary].forEach((text) => {
        const td = document.createElement('td');
        td.textContent = text;
        tr.appendChild(td);
      });

      const statusTd = document.createElement('td');
      const badge = document.createElement('span');
      const slug = STATUS_CLASS_MAP[o.status] || 'default';
      badge.className = `badge status-${slug}`;
      badge.textContent = o.status;
      statusTd.appendChild(badge);
      tr.appendChild(statusTd);
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error(err);
  }
}