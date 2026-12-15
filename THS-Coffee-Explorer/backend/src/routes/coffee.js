const express = require('express');
const { readJSON, writeJSON } = require('../utils/db');

const router = express.Router();

const MENU_STATUSES = ['พร้อมเสิร์ฟ', 'สินค้าหมดชั่วคราว'];
const BOOKING_STATUSES = ['รอยืนยัน', 'ยืนยันแล้ว', 'ยกเลิก'];
const ZONES = ['indoor', 'outdoor', 'bar'];

// ---------- เมนู ----------
// GET /api/coffee -> เมนูกาแฟทั้งหมด
router.get('/', (req, res) => {
  res.json(readJSON('coffee.json'));
});

// PATCH /api/coffee/:id/status -> เปลี่ยนสถานะเมนู (พร้อมเสิร์ฟ / หมดชั่วคราว)
router.patch('/:id/status', (req, res) => {
  const { status } = req.body || {};
  if (!MENU_STATUSES.includes(status)) {
    return res.status(400).json({ message: `status ต้องเป็น ${MENU_STATUSES.join(' หรือ ')}` });
  }
  const menu = readJSON('coffee.json');
  const item = menu.find((m) => m.id === Number(req.params.id));
  if (!item) return res.status(404).json({ message: 'ไม่พบเมนูนี้' });
  item.status = status;
  writeJSON('coffee.json', menu);
  res.json({ message: 'อัปเดตสถานะเมนูเรียบร้อย', data: item });
});

// ---------- จองโต๊ะ ----------
// GET /api/coffee/bookings -> รายการจองทั้งหมด
router.get('/bookings', (req, res) => {
  res.json(readJSON('coffee-bookings.json'));
});

// POST /api/coffee/bookings -> สร้างการจองใหม่
router.post('/bookings', (req, res) => {
  const { customerName, phone, date, zone, note, takeaway } = req.body || {};
  const guests = req.body && req.body.guests !== undefined ? Number(req.body.guests) : 1;

  if (!customerName || !String(customerName).trim()) {
    return res.status(400).json({ message: 'กรุณากรอกชื่อผู้จอง' });
  }
  if (!/^0\d{9}$/.test(phone || '')) {
    return res.status(400).json({ message: 'เบอร์โทรต้องมี 10 หลักและขึ้นต้นด้วย 0' });
  }
  if (!date || Number.isNaN(new Date(date).getTime())) {
    return res.status(400).json({ message: 'กรุณาเลือกวันและเวลาที่ต้องการจอง' });
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 20) {
    return res.status(400).json({ message: 'จำนวนคนต้องอยู่ระหว่าง 1-20' });
  }
  if (zone && !ZONES.includes(zone)) {
    return res.status(400).json({ message: 'โซนที่นั่งไม่ถูกต้อง' });
  }

  const bookings = readJSON('coffee-bookings.json');
  const newBooking = {
    id: Date.now(),
    customerName: String(customerName).trim(),
    phone,
    date,
    guests,
    zone: zone || 'indoor',
    note: note || '',
    takeaway: Boolean(takeaway),
    status: 'รอยืนยัน'
  };
  bookings.push(newBooking);
  writeJSON('coffee-bookings.json', bookings);
  res.status(201).json({ message: 'บันทึกการจองเรียบร้อย', data: newBooking });
});

// PATCH /api/coffee/bookings/:id/status -> ยืนยัน / ยกเลิกการจอง
router.patch('/bookings/:id/status', (req, res) => {
  const { status } = req.body || {};
  if (!BOOKING_STATUSES.includes(status)) {
    return res.status(400).json({ message: `status ต้องเป็น ${BOOKING_STATUSES.join(' / ')}` });
  }
  const bookings = readJSON('coffee-bookings.json');
  const booking = bookings.find((b) => b.id === Number(req.params.id));
  if (!booking) return res.status(404).json({ message: 'ไม่พบการจองนี้' });
  booking.status = status;
  writeJSON('coffee-bookings.json', bookings);
  res.json({ message: 'อัปเดตสถานะการจองเรียบร้อย', data: booking });
});

module.exports = router;
