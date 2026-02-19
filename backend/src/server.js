const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const path = require('path');

const connectDB = require('./config/db');
const { port, clientOrigin, uploadDir } = require('./config/env');

// Route imports
const authRoutes = require('./routes/auth.routes');
const publicRoutes = require('./routes/public.routes');
const buyerRoutes = require('./routes/buyer.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

// ── Global Middleware ────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: clientOrigin, credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve uploaded files (dev only – use CDN/S3 in production)
app.use('/uploads', express.static(path.resolve(uploadDir)));

// ── API Routes ───────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/buyer', buyerRoutes);
app.use('/api/admin', adminRoutes);

// ── Health check ─────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Error handler ────────────────────────────────
app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

// ── Auto-seed if DB is empty ─────────────────────
const autoSeed = async () => {
  const User = require('./models/User');
  const count = await User.countDocuments();
  if (count === 0) {
    console.log('⚙  Empty database detected — running auto-seed...');
    const { runSeed } = require('./seed/seed');
    await runSeed();
  }
};

// ── Start ────────────────────────────────────────
const start = async () => {
  await connectDB();
  await autoSeed();
  app.listen(port, () => {
    console.log(`\n🚀  API server running on http://localhost:${port}\n`);
  });
};

start();

module.exports = app;
