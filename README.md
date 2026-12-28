# THS-Coffee-Explorer

ร้านกาแฟ (ล่าสุด) — เว็บแอปและระบบหลังบ้านสำหรับดูเมนูกาแฟ สั่งออเดอร์ ติดตามคิว และจองโต๊ะล่วงหน้า สำหรับรายวิชา DTI201 (Full-Stack Software Development Skills, Thammasat University, Lampang Campus)

## เป้าหมายของระบบ
- แสดงเมนูกาแฟ สั่งกาแฟพร้อมรับหมายเลขคิว และติดตามคิวแบบอัปเดตอัตโนมัติ
- รองรับการจองโต๊ะล่วงหน้าและหน้า Admin (`/admin`) สำหรับจัดการสถานะออเดอร์ การจอง และเมนู
- ฝึกใช้งาน HTML, CSS, JavaScript, Node.js + Express API และการจัดเก็บข้อมูลแบบ JSON
- เก็บ Learning Journey Dataset และเอกสารประกอบของรายวิชา

## วิธีรันระบบ
1. ดาวน์โหลดหรือ Clone โค้ดจาก Repository ลงเครื่อง แล้วเข้าไปที่โฟลเดอร์ `backend`
2. ติดตั้งแพ็กเกจและรันเซิร์ฟเวอร์:
   ```bash
   npm install
   npm start
3. เปิด http://localhost:3000 (หน้าเว็บ) และ http://localhost:3000/admin (หน้าหลังบ้าน)
4. ทดสอบเบื้องต้น (ขณะที่ server รันอยู่): npm run smoke

## ฟีเจอร์หลัก
• แสดงเมนูกาแฟ (ตารางและการ์ดเมนูแนะนำ) จาก REST API
• สั่งกาแฟ: เลือกเมนูลงตะกร้า ส่งออเดอร์ แล้วรับหมายเลขคิว (ราคารวมคำนวณที่ฝั่ง backend)
• ติดตามคิว: ตารางคิวอัปเดตทุก 5 วินาที และไฮไลต์คิวของตัวเอง
• จองโต๊ะ: เลือกวัน-เวลา จำนวนคน โซนที่นั่ง พร้อมตรวจข้อมูลทั้งหน้าบ้านและหลังบ้าน
• หน้า Admin (/admin): เปลี่ยนสถานะออเดอร์ ยืนยัน/ยกเลิกการจอง และตั้งเมนูพร้อมเสิร์ฟ/หมดชั่วคราว

## โครงสร้างโฟลเดอร์
• backend/: Node.js + Express API (src/server.js, src/routes/coffee.js, src/routes/orders.js, data/*.json)
• frontend/: coffee.html (+ coffee-script.js, order-script.js), admin.html (+ admin.js), styles.css (เรียก API ด้วย fetch)
• docs/: Data Dictionary, Learning Journey Dataset, Reasoning Trace
• scripts/: smoke test

## API
- GET /health — ตรวจสถานะ server
- GET /api/coffee — เมนูกาแฟทั้งหมด
- PATCH /api/coffee/:id/status — ตั้งเมนูพร้อมเสิร์ฟ / หมดชั่วคราว
- GET /api/orders — ออเดอร์ทั้งหมด (กรองด้วย ?status=)
- GET /api/orders/:id — ดูออเดอร์เดียว
- POST /api/orders — สั่งกาแฟ ได้หมายเลขคิว
- PATCH /api/orders/:id/status — เปลี่ยนสถานะออเดอร์
- GET /api/coffee/bookings — รายการจองทั้งหมด
- POST /api/coffee/bookings — สร้างการจองใหม่
- PATCH /api/coffee/bookings/:id/status — ยืนยัน / ยกเลิกการจอง

## การอ้างอิงโค้ดและส่วนที่แก้ไขเอง
- ขอบเขตการอ้างอิง: นำมาใช้เป็นแนวทางอ้างอิงเฉพาะระบบหลังบ้านบางส่วนจากโปรเจกต์ตัวอย่างของเพื่อน (Nannasap-Coffee-Shop-App-main) เท่านั้น ไม่ได้นำส่วนอื่นของเพื่อนมาใช้
- ส่วนที่ไม่ได้นำมาใช้: ไม่ได้นำฝั่งหน้าบ้าน React/TypeScript, legacy-frontend, ไฟล์ infra/Docker, สคริปต์ smoke-test และชุดข้อมูลตัวอย่างอื่น ๆ ของเพื่อนมาใช้
- ส่วนที่แก้ไขและเพิ่มเติมเอง:
  - ปรับ frontend/coffee-script.js ให้ส่ง payload ตรงกับ backend (customerName, items ที่มี menuId และ quantity, takeaway, note)
  - เพิ่ม try/catch ครอบการอ่าน/เขียนไฟล์ JSON ใน backend/src/routes/orders.js ตอนบันทึกออเดอร์
  - เพิ่มการตรวจ targetId (จำนวนเต็มบวก) ก่อนอ่าน/อัปเดตข้อมูลใน PATCH ของ backend/src/routes/coffee.js ทั้งเมนูและการจอง พร้อมดัก 404 และบันทึก JSON
  - คงโครงสร้างหลักของโปรเจกต์และเพิ่มข้อควรระวังให้ตรวจค่าสถานะเมนูระหว่าง coffee.js, orders.js และไฟล์ JSON ให้ตรงกันก่อนรันจริง

## ส่วนที่รับผิดชอบในโครงงาน
- ผู้จัดทำ: นางสาวธัญญาเรศ แสงเพ็ชร (รหัสนักศึกษา: 6809610113)
- หน้าที่ที่รับผิดชอบ: กำหนดโจทย์และความต้องการของระบบ ทำงานร่วมกับ AI ในการพัฒนาและปรับปรุงโค้ด ตรวจสอบแนวคิดอ้างอิงเฉพาะฝั่งหลังบ้านโดยไม่นำส่วนอื่นมาใช้ แก้ไข validation/error handling และ schema ให้สอดคล้องกัน อัปเดต README.md ตรวจสอบความเรียบร้อยของไฟล์ และอัปโหลดขึ้น GitHub เพื่อส่งงาน
- 
