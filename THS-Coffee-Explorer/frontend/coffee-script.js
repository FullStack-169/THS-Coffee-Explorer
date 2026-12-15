const COFFEE_API_URL = '/api/coffee';
const BOOKING_API_URL = '/api/coffee/bookings';

document.addEventListener('DOMContentLoaded', () => {
  fetchCoffeeData();
  setupBookingValidation();
});

// ดึงข้อมูลเมนูกาแฟจาก Backend
async function fetchCoffeeData() {
  try {
    const res = await fetch(COFFEE_API_URL);
    if (!res.ok) throw new Error('ไม่สามารถดึงข้อมูลกาแฟได้');
    const data = await res.json();
    renderCoffeeTable(data);
    renderCoffeeGrid(data);
  } catch (err) {
    console.error('Fetch error:', err);
  }
}

function renderCoffeeTable(items) {
  const tbody = document.getElementById('coffee-table-body');
  if (!tbody) return;
  tbody.innerHTML = items.map(item => `
    <tr>
      <td>${item.name}</td>
      <td>${item.category}</td>
      <td>${item.price}</td>
      <td>${item.status}</td>
    </tr>
  `).join('');
}

function renderCoffeeGrid(items) {
  const grid = document.getElementById('coffee-grid');
  if (!grid) return;
  grid.innerHTML = items.map(item => `
    <article>
      <h4>${item.id}. ${item.name}</h4>
      <p><strong>ประเภท:</strong> ${item.category}</p>
      <p><strong>รายละเอียด:</strong> ${item.description}</p>
      <p><strong>ส่วนผสมหลัก:</strong></p>
      <ul>
        ${(item.ingredients || []).map(ing => `<li>${ing}</li>`).join('')}
      </ul>
    </article>
  `).join('');
}

// ระบบตรวจสอบแบบฟอร์ม + ส่งข้อมูลไป Backend (POST)
function setupBookingValidation() {
  const form = document.getElementById('bookingForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const customerName = document.getElementById('customer-name');
    const phone = document.getElementById('phone');
    const date = document.getElementById('booking-date');
    const zone = document.getElementById('seat-zone');
    const note = document.getElementById('note-content');
    const takeaway = document.getElementById('takeaway');
    const guests = document.getElementById('guests');

    let isValid = true;

    if (customerName.value.trim() === '') {
      document.getElementById('nameError').textContent = 'กรุณากรอกชื่อผู้จอง';
      customerName.classList.add('invalid');
      isValid = false;
    } else {
      document.getElementById('nameError').textContent = '';
      customerName.classList.remove('invalid');
    }

    const phonePattern = /^0\d{9}$/;
    if (!phonePattern.test(phone.value.trim())) {
      document.getElementById('phoneError').textContent = 'เบอร์โทรต้องมี 10 หลัก';
      phone.classList.add('invalid');
      isValid = false;
    } else {
      document.getElementById('phoneError').textContent = '';
      phone.classList.remove('invalid');
    }

    if (date && date.value === '') {
      document.getElementById('dateError').textContent = 'กรุณาเลือกวันและเวลา';
      date.classList.add('invalid');
      isValid = false;
    } else if (date) {
      document.getElementById('dateError').textContent = '';
      date.classList.remove('invalid');
    }

    const guestCount = Number(guests ? guests.value : 1);
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 20) {
      document.getElementById('guestsError').textContent = 'จำนวนคนต้องอยู่ระหว่าง 1-20';
      guests.classList.add('invalid');
      isValid = false;
    } else if (guests) {
      document.getElementById('guestsError').textContent = '';
      guests.classList.remove('invalid');
    }

    if (isValid) {
      try {
        const res = await fetch(BOOKING_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerName: customerName.value.trim(),
            phone: phone.value.trim(),
            date: date ? date.value : '',
            guests: guestCount,
            zone: zone ? zone.value : '',
            note: note ? note.value.trim() : '',
            takeaway: takeaway ? takeaway.checked : false
          })
        });

        if (res.ok) {
          alert('ส่งคำขอจองโต๊ะเรียบร้อยแล้ว ร้านจะยืนยันการจองให้อีกครั้ง');
          form.reset();
        } else {
          alert('เกิดข้อผิดพลาดในการบันทึกการจอง');
        }
      } catch (err) {
        console.error('Error submitting booking:', err);
        alert('ไม่สามารถเชื่อมต่อ Server หลังบ้านได้');
      }
    }
  });
}