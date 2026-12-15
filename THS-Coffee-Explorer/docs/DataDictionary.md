# Data Dictionary

## coffee.json (เมนูกาแฟ)
| Field | Type | คำอธิบาย |
|---|---|---|
| id | number | รหัสเมนู |
| name | string | ชื่อเมนู |
| category | string | ประเภท (Coffee, Non-Coffee, Signature) |
| price | number | ราคา (บาท) |
| status | string | สถานะ เช่น พร้อมเสิร์ฟ / สินค้าหมดชั่วคราว |
| description | string | รายละเอียดเมนู |
| ingredients | string[] | ส่วนผสมหลัก |

## coffee-bookings.json (การจองโต๊ะ)
| Field | Type | คำอธิบาย |
|---|---|---|
| id | number | รหัสการจอง (Date.now()) |
| customerName | string | ชื่อผู้จอง |
| phone | string | เบอร์โทร 10 หลัก ขึ้นต้นด้วย 0 |
| date | string | วัน-เวลาที่ต้องการเข้าใช้บริการ (datetime-local) |
| guests | number | จำนวนคน (1-20) |
| zone | string | indoor / outdoor / bar |
| note | string | หมายเหตุ / สั่งเมนูล่วงหน้า |
| takeaway | boolean | รับกลับบ้านหรือไม่ |
| status | string | รอยืนยัน / ยืนยันแล้ว / ยกเลิก |

## orders.json (ออเดอร์ / คิว)
| Field | Type | คำอธิบาย |
|---|---|---|
| id | string | รหัสออเดอร์ เช่น ORD-001 |
| queueNumber | number | หมายเลขคิว (เพิ่มทีละ 1) |
| customerName | string | ชื่อผู้สั่ง |
| items | object[] | `{ menuId, drinkName, quantity, price }` ราคาดึงจากเมนูฝั่ง server |
| totalPrice | number | ราคารวม (server คำนวณ) |
| takeaway | boolean | รับกลับบ้านหรือไม่ |
| note | string | หมายเหตุ เช่น หวานน้อย |
| status | string | รอคิว → กำลังทำ → พร้อมรับ → รับแล้ว (หรือ ยกเลิก) |
| createdAt / updatedAt | string | เวลาสร้าง / เวลาอัปเดตล่าสุด (ISO) |
