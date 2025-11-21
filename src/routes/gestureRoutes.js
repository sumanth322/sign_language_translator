const express = require('express');
const router = express.Router();
const gestureController = require('../controllers/gestureController');
const upload = require('../middleware/upload');

/**
 * @route   POST /api/gestures/recognize
 * @desc    Recognize gesture from landmarks
 * @access  Public
 */
router.post('/recognize', gestureController.recognizeGesture);

/**
 * @route   POST /api/gestures/process-frame
 * @desc    Process video frame for gesture detection
 * @access  Public
 */
router.post('/process-frame', upload.single('frame'), gestureController.processFrame);

/**
 * @route   GET /api/gestures/list
 * @desc    Get list of supported gestures
 * @access  Public
 */
router.get('/list', gestureController.getGestureList);

/**
 * @route   GET /api/gestures/stats
 * @desc    Get gesture recognition statistics
 * @access  Public
 */
router.get('/stats', gestureController.getGestureStats);

module.exports = router;
