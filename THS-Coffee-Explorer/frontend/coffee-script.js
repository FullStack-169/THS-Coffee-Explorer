const COFFEE_ENDPOINTS = [
  '/api/coffee',
  '../backend/data/coffee.json'
];

const ORDER_ENDPOINTS = ['/api/orders'];

const FALLBACK_COFFEES = [
  {
    id: 'cafe-roasters',
    name: 'Cafe Roasters',
    area: 'อารีย์',
    category: 'Specialty Coffee',
    rating: 4.8,
    reviews: 120,
    price: 110,
    isOpen: true,
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=60',
    featuredMenu: 'Iced Latte'
  },
  {
    id: 'espresso-lab',
    name: 'Espresso Lab',
    area: 'สุขุมวิท',
    category: 'Specialty Coffee',
    rating: 4.7,
    reviews: 85,
    price: 95,
    isOpen: true,
    image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=800&q=60',
    featuredMenu: 'Americano'
  },
  {
    id: 'slow-and-steady',
    name: 'Slow & Steady',
    area: 'เอกมัย',
    category: 'Slow Bar',
    rating: 4.9,
    reviews: 94,
    price: 140,
    isOpen: true,
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=60',
    featuredMenu: 'Hand Drip'
  },
  {
    id: 'the-bean-corner',
    name: 'The Bean Corner',
    area: 'ลาดพร้าว',
    category: 'Cafe & Bakery',
    rating: 4.5,
    reviews: 52,
    price: 105,
    isOpen: true,
    image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=60',
    featuredMenu: 'Croissant & Latte'
  }
];

const state = {
  coffees: [],
  query: '',
  area: '',
  category: '',
  sort: '',
  orders: []
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeCoffeeList(payload) {
  const list = Array.isArray(payload) ? payload : payload?.data || payload?.coffees || [];
  return list.map((item, idx) => ({
    id: item.id ?? `coffee-${idx + 1}`,
    name: item.name ?? item.title ?? `ร้านกาแฟ #${idx + 1}`,
    area: item.area ?? item.district ?? 'กรุงเทพฯ',
    category: item.category ?? 'Specialty Coffee',
    rating: Number(item.rating ?? 4.5),
    reviews: Number(item.reviews ?? item.reviewCount ?? 10),
    price: Number(item.price ?? item.avgPrice ?? 100),
    isOpen: item.isOpen !== false,
    image:
      item.image ||
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=60',
    featuredMenu: item.featuredMenu || item.menu?.[0]?.name || 'Iced Latte'
  }));
}

async function fetchFirstOk(urls) {
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      return await res.json();
    } catch (_) {
      // ลอง endpoint ถัดไป
    }
  }
  return null;
}

function getFilteredCoffees() {
  const q = state.query.trim().toLowerCase();
  const filtered = state.coffees.filter((c) => {
    const matchQuery =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.area.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.featuredMenu.toLowerCase().includes(q);
    const matchArea = !state.area || c.area.includes(state.area);
    const matchCategory = !state.category || c.category === state.category;
    return matchQuery && matchArea && matchCategory;
  });

  if (state.sort === 'rating-desc') filtered.sort((a, b) => b.rating - a.rating);
  if (state.sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
  if (state.sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);

  return filtered;
}

function renderCoffees() {
  const grid = document.getElementById('coffee-grid');
  const banner = document.getElementById('status-banner');
  const list = getFilteredCoffees();

  banner.textContent = `พบร้านกาแฟ ${list.length} ร้าน`;

  if (!list.length) {
    grid.innerHTML = '<p>ไม่พบร้านกาแฟตามเงื่อนไขที่เลือก ลองเปลี่ยนคำค้นหาหรือหมวดหมู่</p>';
    return;
  }

  grid.innerHTML = list
    .map(
      (c) => `
      <article class="coffee-card">
        <img class="coffee-thumb" src="${escapeHtml(c.image)}" alt="${escapeHtml(c.name)}" loading="lazy" />
        <div class="coffee-body">
          <h3 class="coffee-title">${escapeHtml(c.name)} (${escapeHtml(c.area)})</h3>
          <div class="coffee-meta">★ ${escapeHtml(c.rating.toFixed(1))} (${escapeHtml(c.reviews)} รีวิว) · ฿${escapeHtml(c.price)}</div>
          <div class="coffee-meta">${escapeHtml(c.category)}</div>
          ${c.isOpen ? '<span class="badge-open">เปิดบริการ</span>' : ''}
          <button type="button" class="btn-card" data-select-coffee="${escapeHtml(c.id)}">
            ดูเมนู &amp; จอง/สั่งซื้อ
          </button>
        </div>
      </article>
    `
    )
    .join('');

  grid.querySelectorAll('[data-select-coffee]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-select-coffee');
      const select = document.getElementById('order-coffee-select');
      const menuInput = document.getElementById('order-menu-input');
      const chosen = state.coffees.find((x) => String(x.id) === String(id));
      if (select && chosen) {
        select.value = String(chosen.id);
        if (menuInput && !menuInput.value) menuInput.value = chosen.featuredMenu;
      }
      document.getElementById('quick-order')?.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function renderOrderSelect() {
  const select = document.getElementById('order-coffee-select');
  if (!select) return;
  select.innerHTML = state.coffees
    .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`)
    .join('');
}

function renderRecentOrders() {
  const ul = document.getElementById('recent-orders-list');
  if (!ul) return;
  if (!state.orders.length) {
    ul.innerHTML = '<li>ยังไม่มีรายการสั่งซื้อล่าสุด</li>';
    return;
  }
  ul.innerHTML = state.orders
    .slice(-5)
    .reverse()
    .map(
      (o) =>
        `<li>• ${escapeHtml(o.coffeeName || o.coffeeId)} — ${escapeHtml(o.menu || o.item || 'ออเดอร์')}</li>`
    )
    .join('');
}

  async function submitOrder(event) {
  event.preventDefault();
  const select = document.getElementById('order-coffee-select');
  const menuInput = document.getElementById('order-menu-input');
  const qtyInput = document.getElementById('order-qty-input');
  const feedback = document.getElementById('order-feedback');

  const coffeeId = select.value;
  const coffee = state.coffees.find((c) => String(c.id) === String(coffeeId));
  const rawQty = qtyInput.value.trim();
  const parsedQty = Number.parseInt(rawQty, 10);
  const quantity = Number.isInteger(parsedQty) && parsedQty > 0 ? parsedQty : 1;

  const menuNote = menuInput.value.trim();
  const numericMenuId = Number(coffee?.id);
  const payload = Number.isInteger(numericMenuId)
    ? {
        customerName: 'ลูกค้าหน้าเว็บ',
        items: [{ menuId: numericMenuId, quantity }],
        takeaway: false,
        note: menuNote,
      }
    : {
        coffeeId,
        coffeeName: coffee?.name || coffeeId,
        menu: menuNote,
        note: menuNote,
        createdAt: new Date().toISOString(),
      };

  let saved = false;
  let rejectedByServer = false;
  let serverMessage = '';

  for (const url of ORDER_ENDPOINTS) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        saved = true;
        serverMessage = data.message || '';
        break;
      }
      serverMessage = data.message || '';
      if (res.status >= 400 && res.status < 500) {
        rejectedByServer = true;
        break;
      }
    } catch (_) {
      // fallback ไปเก็บใน state หน้าเว็บเมื่อติดต่อเซิร์ฟเวอร์ไม่ได้
    }
  }

  if (saved) {
    state.orders.push({
      coffeeName: coffee?.name || coffeeId,
      menu: menuNote || `x${quantity}`,
    });
    renderRecentOrders();
    menuInput.value = '';
    qtyInput.value = '';
    feedback.textContent = serverMessage || 'บันทึกคำสั่งซื้อลงระบบเรียบร้อยแล้ว';
    return;
  }

  if (rejectedByServer) {
    feedback.textContent = serverMessage || 'ไม่สามารถส่งคำสั่งซื้อได้ กรุณาตรวจสอบเมนูหรือจำนวน';
    return;
  }

  state.orders.push({
    coffeeName: coffee?.name || coffeeId,
    menu: menuNote || `x${quantity}`,
  });
  renderRecentOrders();
  menuInput.value = '';
  qtyInput.value = '';
  feedback.textContent =
    serverMessage || 'บันทึกคำสั่งซื้อในหน้าเว็บแล้ว (ตรวจสอบเมนู/รหัสใน /api/coffee)';
}

function bindEvents() {
  document.getElementById('search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.query = document.getElementById('search-input')?.value || '';
    state.area = document.getElementById('area-select')?.value || '';
    state.sort = document.getElementById('sort-select')?.value || '';
    renderCoffees();
  });

  document.getElementById('category-chips')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    document.querySelectorAll('#category-chips .chip').forEach((el) => el.classList.remove('active'));
    btn.classList.add('active');
    state.category = btn.getAttribute('data-category') || '';
    renderCoffees();
  });

  document.getElementById('quick-order-form')?.addEventListener('submit', submitOrder);
}

async function init() {
  bindEvents();
  const data = await fetchFirstOk(COFFEE_ENDPOINTS);
  const normalized = normalizeCoffeeList(data);
  state.coffees = normalized.length ? normalized : FALLBACK_COFFEES;
  renderOrderSelect();
  renderRecentOrders();
  renderCoffees();
}

init();