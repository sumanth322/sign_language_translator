const { v4: uuidv4 } = require('uuid');

// In-memory storage (use database in production)
const rooms = new Map();

/**
 * Create a new room
 */
exports.createRoom = (req, res) => {
  try {
    const { name, createdBy } = req.body;
    
    const roomId = uuidv4();
    const room = {
      id: roomId,
      name: name || `Room ${roomId.substring(0, 8)}`,
      createdBy: createdBy || 'Anonymous',
      createdAt: new Date(),
      users: [],
      isActive: true,
    };

    rooms.set(roomId, room);

    res.status(201).json({
      success: true,
      data: room,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Get all active rooms
 */
exports.getAllRooms = (req, res) => {
  try {
    const activeRooms = Array.from(rooms.values()).filter(room => room.isActive);
    
    res.json({
      success: true,
      count: activeRooms.length,
      data: activeRooms,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Get room by ID
 */
exports.getRoomById = (req, res) => {
  try {
    const { roomId } = req.params;
    const room = rooms.get(roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        error: 'Room not found',
      });
    }

    res.json({
      success: true,
      data: room,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Delete a room
 */
exports.deleteRoom = (req, res) => {
  try {
    const { roomId } = req.params;
    const room = rooms.get(roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        error: 'Room not found',
      });
    }

    rooms.delete(roomId);

    res.json({
      success: true,
      message: 'Room deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Get users in a room
 */
exports.getRoomUsers = (req, res) => {
  try {
    const { roomId } = req.params;
    const room = rooms.get(roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        error: 'Room not found',
      });
    }

    res.json({
      success: true,
      count: room.users.length,
      data: room.users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
