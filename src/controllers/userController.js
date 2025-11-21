const { v4: uuidv4 } = require('uuid');

// In-memory storage (use database in production)
const users = new Map();

/**
 * Create a new user session
 */
exports.createUser = (req, res) => {
  try {
    const { username } = req.body;

    if (!username) {
      return res.status(400).json({
        success: false,
        error: 'Username is required',
      });
    }

    const userId = uuidv4();
    const user = {
      id: userId,
      username,
      createdAt: new Date(),
      isActive: true,
    };

    users.set(userId, user);

    res.status(201).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Get user by ID
 */
exports.getUserById = (req, res) => {
  try {
    const { userId } = req.params;
    const user = users.get(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Update user details
 */
exports.updateUser = (req, res) => {
  try {
    const { userId } = req.params;
    const updates = req.body;

    const user = users.get(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    Object.assign(user, updates);
    users.set(userId, user);

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Get all active users
 */
exports.getAllUsers = (req, res) => {
  try {
    const activeUsers = Array.from(users.values()).filter(user => user.isActive);

    res.json({
      success: true,
      count: activeUsers.length,
      data: activeUsers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
