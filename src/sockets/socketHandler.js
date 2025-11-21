const rooms = new Map();
const users = new Map();

module.exports = function(io) {
  io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.id}`);

    // Join room
    socket.on('join-room', ({ roomId, userId, username }) => {
      socket.join(roomId);
      
      // Store user info
      users.set(socket.id, {
        userId,
        username,
        roomId,
        socketId: socket.id,
      });

      // Update room
      if (!rooms.has(roomId)) {
        rooms.set(roomId, {
          id: roomId,
          users: new Map(),
          createdAt: new Date(),
        });
      }
      
      const room = rooms.get(roomId);
      room.users.set(userId, {
        userId,
        username,
        socketId: socket.id,
        joinedAt: new Date(),
      });

      // Notify others in room
      socket.to(roomId).emit('user-connected', {
        userId,
        username,
        socketId: socket.id,
      });

      // Send current room users to the new user
      const roomUsers = Array.from(room.users.values()).filter(u => u.userId !== userId);
      socket.emit('room-users', roomUsers);

      console.log(`👤 ${username} joined room ${roomId}`);
    });

    // WebRTC Signaling - Offer
    socket.on('offer', ({ offer, to }) => {
      socket.to(to).emit('offer', {
        offer,
        from: socket.id,
      });
    });

    // WebRTC Signaling - Answer
    socket.on('answer', ({ answer, to }) => {
      socket.to(to).emit('answer', {
        answer,
        from: socket.id,
      });
    });

    // WebRTC Signaling - ICE Candidate
    socket.on('ice-candidate', ({ candidate, to }) => {
      socket.to(to).emit('ice-candidate', {
        candidate,
        from: socket.id,
      });
    });

    // Gesture detected
    socket.on('gesture-detected', ({ gesture, confidence, roomId }) => {
      const user = users.get(socket.id);
      if (user) {
        socket.to(roomId).emit('gesture-received', {
          gesture,
          confidence,
          userId: user.userId,
          username: user.username,
          timestamp: new Date(),
        });
      }
    });

    // Chat message
    socket.on('chat-message', ({ message, roomId }) => {
      const user = users.get(socket.id);
      if (user) {
        io.to(roomId).emit('chat-message', {
          message,
          userId: user.userId,
          username: user.username,
          timestamp: new Date(),
        });
      }
    });

    // Leave room
    socket.on('leave-room', ({ roomId }) => {
      handleUserLeave(socket, roomId);
    });

    // Disconnect
    socket.on('disconnect', () => {
      const user = users.get(socket.id);
      if (user) {
        handleUserLeave(socket, user.roomId);
      }
      console.log(`❌ User disconnected: ${socket.id}`);
    });
  });

  function handleUserLeave(socket, roomId) {
    const user = users.get(socket.id);
    if (!user) return;

    const room = rooms.get(roomId);
    if (room) {
      room.users.delete(user.userId);
      
      // Notify others
      socket.to(roomId).emit('user-disconnected', {
        userId: user.userId,
        username: user.username,
      });

      // Remove room if empty
      if (room.users.size === 0) {
        rooms.delete(roomId);
        console.log(`🗑️  Room ${roomId} removed (empty)`);
      }
    }

    users.delete(socket.id);
    socket.leave(roomId);
    console.log(`👋 ${user.username} left room ${roomId}`);
  }
};
