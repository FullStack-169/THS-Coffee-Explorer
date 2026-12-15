# Coffee House Explorer

เว็บแอปร้านกาแฟสำหรับรายวิชา DTI201 (Full Stack) ดูเมนูกาแฟและจองโต๊ะล่วงหน้า

## Features
- แสดงเมนูกาแฟ (ตารางและการ์ดเมนูแนะนำ) จาก REST API
- **สั่งกาแฟ**: เลือกเมนูลงตะกร้า ส่งออเดอร์ แล้วรับหมายเลขคิว (ราคารวมคำนวณที่ backend)
- **ติดตามคิว**: ตารางคิวอัปเดตทุก 5 วินาที และไฮไลต์คิวของตัวเอง
- **จองโต๊ะ**: เลือกวัน-เวลา จำนวนคน โซนที่นั่ง พร้อม validation ทั้งหน้าบ้านและหลังบ้าน
- **หน้า Admin** (`/admin`): เปลี่ยนสถานะออเดอร์, ยืนยัน/ยกเลิกการจอง, ตั้งเมนูพร้อมเสิร์ฟ/หมดชั่วคราว

## Project Structure
- `backend/`  : Node.js + Express API (`src/server.js`, `src/routes/coffee.js`, `src/routes/orders.js`, `data/*.json`)
- `frontend/` : coffee.html (+ coffee-script.js, order-script.js), admin.html (+ admin.js), styles.css (เรียก API ด้วย fetch)
- `docs/`     : Data Dictionary, Learning Journey Dataset, Reasoning Trace
- `scripts/`  : smoke test

## How to Run
```bash
cd backend
npm install
npm start
```
เปิด http://localhost:3000 (หน้าเว็บ) และ http://localhost:3000/admin (หลังบ้าน)

## API
| Method | Path | คำอธิบาย |
|---|---|---|
| GET | /health | ตรวจสถานะ server |
| GET | /api/coffee | เมนูกาแฟทั้งหมด |
| PATCH | /api/coffee/:id/status | ตั้งเมนูพร้อมเสิร์ฟ / หมดชั่วคราว |
| GET | /api/orders | ออเดอร์ทั้งหมด (กรองด้วย `?status=`) |
| GET | /api/orders/:id | ดูออเดอร์เดียว |
| POST | /api/orders | สั่งกาแฟ ได้หมายเลขคิว |
| PATCH | /api/orders/:id/status | เปลี่ยนสถานะออเดอร์ |
| GET | /api/coffee/bookings | รายการจองทั้งหมด |
| POST | /api/coffee/bookings | สร้างการจองใหม่ |
| PATCH | /api/coffee/bookings/:id/status | ยืนยัน / ยกเลิกการจอง |

ทดสอบเบื้องต้น (ขณะ server รันอยู่): `npm run smoke`

## Course
DTI201 Full-Stack Software Development Skills, Thammasat University, Lampang Campus
