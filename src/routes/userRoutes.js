const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

/**
 * @route   POST /api/users
 * @desc    Create a new user session
 * @access  Public
 */
router.post('/', userController.createUser);

/**
 * @route   GET /api/users/:userId
 * @desc    Get user details
 * @access  Public
 */
router.get('/:userId', userController.getUserById);

/**
 * @route   PUT /api/users/:userId
 * @desc    Update user details
 * @access  Public
 */
router.put('/:userId', userController.updateUser);

/**
 * @route   GET /api/users
 * @desc    Get all active users
 * @access  Public
 */
router.get('/', userController.getAllUsers);

module.exports = router;
