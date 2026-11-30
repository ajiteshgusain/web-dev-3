import { Server } from 'socket.io';

let io;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    },
  });

  io.on('connection', (socket) => {
    // Join a specific project room when a user opens its Kanban board
    socket.on('join:project', (projectId) => {
      if (projectId) {
        socket.join(projectId);
      }
    });

    // Leave the room when navigating away
    socket.on('leave:project', (projectId) => {
      if (projectId) {
        socket.leave(projectId);
      }
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO has not been initialized');
  }
  return io;
};