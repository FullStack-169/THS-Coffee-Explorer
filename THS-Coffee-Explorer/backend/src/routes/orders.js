const express = require('express');
const { readJSON, writeJSON } = require('../utils/db');

const router = express.Router();

const ORDER_STATUSES = ['รอคิว', 'กำลังทำ', 'พร้อมรับ', 'รับแล้ว', 'ยกเลิก'];
const FINAL_STATUSES = ['รับแล้ว', 'ยกเลิก'];
const MAX_QTY_PER_ITEM = 10;

router.get('/', (req, res) => {
  try {
    let orders = readJSON('orders.json');
    if (req.query.status) {
      orders = orders.filter((o) => o.status === req.query.status);
    }
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการโหลดรายการออเดอร์' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const order = readJSON('orders.json').find((o) => String(o.id) === String(req.params.id));
    if (!order) return res.status(404).json({ message: 'ไม่พบออเดอร์นี้' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการค้นหาออเดอร์' });
  }
});

router.post('/', (req, res) => {
  const { customerName, takeaway, note, items } = req.body || {};

  if (!customerName || !String(customerName).trim()) {
    return res.status(400).json({ message: 'กรุณากรอกชื่อผู้สั่ง' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'กรุณาเลือกเมนูอย่างน้อย 1 รายการ' });
  }

  try {
    const menu = readJSON('coffee.json');
    const orderItems = [];

    for (const it of items) {
      const quantity = Number(it.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY_PER_ITEM) {
        return res.status(400).json({ message: `จำนวนต่อเมนูต้องอยู่ระหว่าง 1-${MAX_QTY_PER_ITEM}` });
      }
      const drink = menu.find((m) => Number(m.id) === Number(it.menuId));
      if (!drink) {
        return res.status(400).json({ message: `ไม่พบเมนูรหัส ${it.menuId}` });
      }
      if (drink.status !== 'พร้อมเสิร์ฟ') {
        return res.status(400).json({ message: `${drink.name} หมดชั่วคราว` });
      }
      orderItems.push({
        menuId: drink.id,
        drinkName: drink.name,
        quantity,
        price: Number(drink.price)
      });
    }

    const orders = readJSON('orders.json');
    const queueNumber = orders.reduce((max, o) => Math.max(max, Number(o.queueNumber) || 0), 0) + 1;
    const now = new Date().toISOString();

    const newOrder = {
      id: `ORD-${String(queueNumber).padStart(3, '0')}`,
      queueNumber,
      customerName: String(customerName).trim(),
      items: orderItems,
      totalPrice: orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
      takeaway: Boolean(takeaway),
      note: note ? String(note).trim() : '',
      status: 'รอคิว',
      createdAt: now,
      updatedAt: now
    };

    orders.push(newOrder);
    writeJSON('orders.json', orders);
    res.status(201).json({ message: 'รับออเดอร์เรียบร้อย', data: newOrder });
  } catch (err) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการบันทึกออเดอร์' });
  }
});

router.patch('/:id/status', (req, res) => {
  const { status } = req.body || {};
  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ message: `status ต้องเป็น ${ORDER_STATUSES.join(' / ')}` });
  }

  const targetId = String(req.params.id || '').trim();
  if (!targetId) {
    return res.status(400).json({ message: 'รหัสออเดอร์ไม่ถูกต้อง' });
  }

  try {
    const orders = readJSON('orders.json');
    const order = orders.find((o) => String(o.id) === targetId);
    if (!order) return res.status(404).json({ message: 'ไม่พบออเดอร์นี้' });
    if (FINAL_STATUSES.includes(order.status)) {
      return res.status(409).json({
        message: `ออเดอร์นี้อยู่ในสถานะ "${order.status}" แล้ว เปลี่ยนสถานะไม่ได้`
      });
    }

    order.status = status;
    order.updatedAt = new Date().toISOString();
    writeJSON('orders.json', orders);
    res.json({ message: 'อัปเดตสถานะเรียบร้อย', data: order });
  } catch (err) {
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการอัปเดตสถานะออเดอร์' });
  }
});

module.exports = router;