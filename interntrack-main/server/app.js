const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const applicationRoutes = require('./routes/applicationRoutes');
const notFoundMiddleware = require('./middleware/notFoundMiddleware');
const errorMiddleware = require('./middleware/errorMiddleware');
const AppError = require('./utils/AppError');

const app = express();

// Security & CORS middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  })
);

// Parse incoming JSON bodies
app.use(express.json({ limit: '1mb' }));

// Health check route
app.get('/api/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    service: 'InternTrack API',
    database: dbReady ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

// Guard database-backed routes when MongoDB is disconnected
app.use('/api/applications', (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return next(
      new AppError(
        'Database connection is unavailable. Please check your MongoDB configuration.',
        503
      )
    );
  }
  return next();
});

// Application REST API routes
app.use('/api/applications', applicationRoutes);

// 404 & centralized error middleware
app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
