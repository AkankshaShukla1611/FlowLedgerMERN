const express = require('express');
const mongoose = require('mongoose');
const authRoutes = require('./authRoutes');
const transactionRoutes = require('./transactionRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;

  res.json({
    success: true,
    message: 'Flowledger API is running',
    database: dbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/transactions', transactionRoutes);

module.exports = router;
