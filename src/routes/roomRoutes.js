const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');

/**
 * @route   POST /api/rooms
 * @desc    Create a new room
 * @access  Public
 */
router.post('/', roomController.createRoom);

/**
 * @route   GET /api/rooms
 * @desc    Get all active rooms
 * @access  Public
 */
router.get('/', roomController.getAllRooms);

/**
 * @route   GET /api/rooms/:roomId
 * @desc    Get room details by ID
 * @access  Public
 */
router.get('/:roomId', roomController.getRoomById);

/**
 * @route   DELETE /api/rooms/:roomId
 * @desc    Delete a room
 * @access  Public
 */
router.delete('/:roomId', roomController.deleteRoom);

/**
 * @route   GET /api/rooms/:roomId/users
 * @desc    Get users in a room
 * @access  Public
 */
router.get('/:roomId/users', roomController.getRoomUsers);

module.exports = router;
