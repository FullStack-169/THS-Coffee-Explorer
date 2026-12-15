// ระบบสั่งกาแฟ: เมนู -> ตะกร้า -> ส่งออเดอร์ -> ติดตามคิว
const MENU_URL = '/api/coffee';
const ORDERS_URL = '/api/orders';
const QUEUE_REFRESH_MS = 5000;
const MY_QUEUE_KEY = 'myQueueNumbers';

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
    menuItems = await res.json();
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
    btn.addEventListener('click', () => changeQty(item.id, 1));

    card.append(title, info, btn);
    box.appendChild(card);
  });
}

// ---------- ตะกร้า ----------
function changeQty(menuId, delta) {
  const next = (cart.get(menuId) || 0) + delta;
  if (next <= 0) cart.delete(menuId);
  else if (next <= 10) cart.set(menuId, next);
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
    const item = menuItems.find((m) => m.id === menuId);
    if (!item) return;
    total += item.price * qty;

    const li = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = `${item.name} × ${qty} = ${item.price * qty} บาท`;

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
  let isValid = true;

  if (nameInput.value.trim() === '') {
    nameError.textContent = 'กรุณากรอกชื่อผู้สั่ง';
    nameInput.classList.add('invalid');
    isValid = false;
  } else {
    nameError.textContent = '';
    nameInput.classList.remove('invalid');
  }

  if (cart.size === 0) {
    cartError.textContent = 'กรุณาเลือกเมนูอย่างน้อย 1 รายการ';
    isValid = false;
  } else {
    cartError.textContent = '';
  }
  if (!isValid) return;

  const body = {
    customerName: nameInput.value.trim(),
    note: document.getElementById('order-note').value.trim(),
    takeaway: document.getElementById('order-takeaway').checked,
    items: [...cart.entries()].map(([menuId, quantity]) => ({ menuId, quantity }))
  };

  try {
    const res = await fetch(ORDERS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const result = await res.json();
    if (!res.ok) {
      cartError.textContent = result.message || 'สั่งซื้อไม่สำเร็จ';
      return;
    }
    showOrderResult(result.data);
    saveMyQueue(result.data.queueNumber);
    cart.clear();
    renderCart();
    document.getElementById('orderForm').reset();
    loadQueue();
  } catch (err) {
    console.error(err);
    cartError.textContent = 'ไม่สามารถเชื่อมต่อ Server ได้';
  }
}

function showOrderResult(order) {
  const box = document.getElementById('order-result');
  box.hidden = false;
  box.textContent = `สั่งสำเร็จ! คิวของคุณคือ ${order.queueNumber} (ยอดรวม ${order.totalPrice} บาท)`;
}

// จำหมายเลขคิวของตัวเองไว้ในเบราว์เซอร์ เพื่อไฮไลต์ในตารางคิว
function getMyQueues() {
  try {
    return JSON.parse(localStorage.getItem(MY_QUEUE_KEY)) || [];
  } catch (err) {
    return [];
  }
}

function saveMyQueue(queueNumber) {
  try {
    localStorage.setItem(MY_QUEUE_KEY, JSON.stringify([...getMyQueues(), queueNumber].slice(-10)));
  } catch (err) {
    // ถ้าเบราว์เซอร์ไม่ให้ใช้ localStorage ก็แค่ไม่ไฮไลต์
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
    const active = orders.filter((o) => o.status !== 'รับแล้ว' && o.status !== 'ยกเลิก');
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
      const summary = o.items.map((i) => `${i.drinkName} × ${i.quantity}`).join(', ');

      [o.queueNumber, o.customerName, summary].forEach((text) => {
        const td = document.createElement('td');
        td.textContent = text;
        tr.appendChild(td);
      });
      const statusTd = document.createElement('td');
      const badge = document.createElement('span');
      badge.className = `badge status-${o.status}`;
      badge.textContent = o.status;
      statusTd.appendChild(badge);
      tr.appendChild(statusTd);
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error(err);
  }
}
