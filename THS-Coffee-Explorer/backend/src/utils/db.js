const fs = require('fs');
const path = require('path');

// โฟลเดอร์เก็บไฟล์ JSON (เปลี่ยนได้ด้วย DATA_DIR ตอนทดสอบ)
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', '..', 'data');

const readJSON = (filename) => {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) return [];
  try {
    const content = fs.readFileSync(filePath, 'utf-8').trim();
    return content ? JSON.parse(content) : [];
  } catch (err) {
    console.error(`Error reading ${filename}:`, err);
    return [];
  }
};

const writeJSON = (filename, data) => {
  fs.writeFileSync(path.join(DATA_DIR, filename), JSON.stringify(data, null, 2), 'utf-8');
};

module.exports = { readJSON, writeJSON };
