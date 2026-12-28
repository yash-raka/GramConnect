/**
 * ============================================================================
 * FILE: server/app.js
 * PURPOSE: Configures the Express application with CORS, JSON parsing,
 *          static uploads, /api/auth, /api/tickets, /api/health, and error handlers.
 * ============================================================================
 */

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const authRoutes = require('./routes/authRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const { LOCAL_UPLOADS_DIR } = require('./services/storageService');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

// 1. Global Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(LOCAL_UPLOADS_DIR));

// 2. Health Check Endpoint
app.get('/api/health', (req, res) => {
  const mongoState = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.json({
    status: 'ok',
    service: 'GramConnect MERN API v2.1',
    database: mongoState,
    awsServices: {
      bedrockAI: process.env.ENABLE_AWS_BEDROCK === 'true' ? 'enabled' : 'local-fallback',
      s3Storage: process.env.ENABLE_AWS_S3 === 'true' ? 'enabled' : 'local-disk',
      snsNotifications: process.env.ENABLE_AWS_SNS === 'true' ? 'enabled' : 'console-sim',
    },
    timestamp: new Date().toISOString(),
  });
});

// 3. Domain API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);

// 4. 404 & Global Error Handling Middleware
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
