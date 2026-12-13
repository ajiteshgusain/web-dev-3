require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const noteRoutes = require('./routes/noteRoutes');
const appEvents = require('./events/appEvents');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Connect to MongoDB
connectDB();

// Core Express Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);

// Socket.IO Real-Time Communication
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Optional JWT handshake verification if client supplies token
  const token = socket.handshake.auth && socket.handshake.auth.token;
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
    } catch (err) {
      console.log(`[socket] Unverified token on socket ${socket.id}`);
    }
  }

  // Join a chat room (defaults to 'general' as shown in Fig 3)
  socket.on('joinRoom', ({ room = 'general', username } = {}) => {
    socket.join(room);
    if (username) {
      socket.username = username;
    } else if (socket.user && socket.user.username) {
      socket.username = socket.user.username;
    }
    console.log(`${socket.id} joined room ${room}`);

    socket.to(room).emit('systemMessage', {
      room,
      text: `${socket.username || socket.id} joined room ${room}`,
      timestamp: new Date().toISOString(),
    });
  });

  // Handle real-time bidirectional chat messages
  socket.on('chatMessage', ({ room = 'general', sender, message }) => {
    const displaySender =
      sender || socket.username || (socket.user && socket.user.username) || socket.id;

    // Emit Node.js EventEmitter event (logs "[general] Aditi: Hey team, backend is ready")
    appEvents.emit('chat:message', {
      room,
      sender: displaySender,
      text: message,
    });

    // Broadcast message to everyone in the room
    io.to(room).emit('chatMessage', {
      room,
      sender: displaySender,
      message,
      timestamp: new Date().toISOString(),
    });
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`);
});
