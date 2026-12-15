require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const coffeeRoutes = require('./routes/coffee');
const orderRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('json spaces', 2);
app.use(cors());
app.use(express.json());

// เสิร์ฟหน้าบ้าน (frontend) จาก Express
const FRONTEND_DIR = path.join(__dirname, '..', '..', 'frontend');
app.get('/', (req, res) => res.sendFile(path.join(FRONTEND_DIR, 'coffee.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(FRONTEND_DIR, 'admin.html')));
app.use(express.static(FRONTEND_DIR));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'coffee-house-api' });
});

// REST API
app.use('/api/coffee', coffeeRoutes);
app.use('/api/orders', orderRoutes);

app.listen(PORT, () => {
  console.log(`Coffee House API running at http://localhost:${PORT}`);
});
