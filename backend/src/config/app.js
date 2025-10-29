const express = require('express');
const cors = require('cors');
const { errorHandler } = require('./middlewares/error.middleware');

const app = express();

// Middleware
app.use(cors()); // Allow frontend communication
app.use(express.json()); // Body parser

// --- Routes Import (Will be filled out later) ---
const authRoutes = require('./routes/auth.routes');

// --- Routes Definition ---
app.use('/api/auth', authRoutes);

// General test route
app.get('/', (req, res) => res.send('BuildFlowCRM API Running!'));

// Error Handler Middleware (MUST be last middleware)
app.use(errorHandler);

module.exports = app;