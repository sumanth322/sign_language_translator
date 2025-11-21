const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const path = require('path');
const config = require('../config/config');

// Import routes
const roomRoutes = require('./routes/roomRoutes');
const gestureRoutes = require('./routes/gestureRoutes');
const userRoutes = require('./routes/userRoutes');

// Import socket handlers
const socketHandler = require('./sockets/socketHandler');

// Initialize Express app
const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
const io = socketIo(server, {
  cors: {
    origin: config.cors.origins,
    credentials: config.cors.credentials,
  },
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: false, // Allow WebRTC
}));
app.use(cors(config.cors));
app.use(compression());
app.use(morgan(config.logging.level));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, '../public')));

// API Routes
app.use('/api/rooms', roomRoutes);
app.use('/api/gestures', gestureRoutes);
app.use('/api/users', userRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.server.env,
  });
});

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Serve room page
app.get('/room/:roomId', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/room.html'));
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    ...(config.server.env === 'development' && { stack: err.stack }),
  });
});

// Initialize Socket.IO handlers
socketHandler(io);

// Start server
const PORT = config.server.port;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 Environment: ${config.server.env}`);
  console.log(`🔌 Socket.IO ready for WebRTC signaling`);
  console.log(`🤖 Python ML service available`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

module.exports = { app, server, io };
