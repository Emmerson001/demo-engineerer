const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const structureRoutes = require('./routes/structureRoutes');
const projectRequestRoutes = require('./routes/projectRequestRoutes');
const projectRoutes = require('./routes/projectRoutes');
const quotationRoutes = require('./routes/quotationRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const messageRoutes = require('./routes/messageRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static frontend files and uploads
app.use(express.static(path.join(__dirname, '../../frontend')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API Route Mounts
app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/structures', structureRoutes);
app.use('/api/project-requests', projectRequestRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/quotations', quotationRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    platform: 'BUILDPRO Engineering & Construction Management System',
    currency: 'NGN (₦)',
    time: new Date().toISOString()
  });
});

// Fallback to index.html for frontend SPA/HTML routes if not an API route
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '../../frontend/index.html'));
  } else {
    res.status(404).json({ success: false, message: 'API Endpoint Not Found' });
  }
});

// Centralized error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` BUILDPRO Engineering Backend Operational on Port ${PORT}`);
  console.log(` Server URL: http://localhost:${PORT}`);
  console.log(` Currency Standard: Nigerian Naira (NGN / ₦)`);
  console.log(`====================================================`);
});
