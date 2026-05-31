const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment configurations
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ==========================================
// 🔗 DATABASE PIPELINE
// ==========================================
const MONGO_URI = process.env.MONGO_URI || "YOUR_MONGODB_ATLAS_CONNECTION_STRING_HERE";

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('🍃 MongoDB Cloud Database Connected Successfully!');
  })
  .catch(err => {
    console.error('❌ MongoDB Connection Failure:', err.message);
  });

// ==========================================
// 🛣️ MOUNT APP ROUTES USING STANDARD REQUIRE
// ==========================================
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));

app.get('/', (req, res) => {
  res.send('🚀 Smart E-Commerce Central Engine API Running...');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// ==========================================
// 📊 ENTERPRISE SYSTEM TELEMETRY DIAGNOSTICS (Senior DevOps Feature)
// ==========================================
app.get('/api/health', async (req, res) => {
  try {
    const Product = require('./models/Product');
    const totalProducts = await Product.countDocuments();
    
    res.json({
      status: 'HEALTHY',
      uptime: `${Math.floor(process.uptime())}s`,
      database: mongoose.connection.readyState === 1 ? 'CONNECTED (MONGODB ATLAS CLOUD)' : 'DISCONNECTED',
      memoryUsage: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)} MB`,
      catalogSize: totalProducts,
      apiGateway: '100% OPERATIONAL',
      environment: 'PRODUCTION_DEMO_WORKSPACE'
    });
  } catch (err) {
    res.status(500).json({ status: 'DEGRADED', error: err.message });
  }
});