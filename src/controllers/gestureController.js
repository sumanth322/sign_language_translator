const gestureService = require('../services/gestureService');

/**
 * Recognize gesture from hand landmarks
 */
exports.recognizeGesture = async (req, res) => {
  try {
    const { landmarks } = req.body;

    if (!landmarks || !Array.isArray(landmarks)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid landmarks data',
      });
    }

    const result = await gestureService.recognizeGesture(landmarks);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Gesture recognition error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Process video frame for gesture detection
 */
exports.processFrame = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No frame data provided',
      });
    }

    const result = await gestureService.processFrame(req.file.path);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Frame processing error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Get list of supported gestures
 */
exports.getGestureList = (req, res) => {
  try {
    const gestures = gestureService.getSupportedGestures();

    res.json({
      success: true,
      count: gestures.length,
      data: gestures,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Get gesture recognition statistics
 */
exports.getGestureStats = (req, res) => {
  try {
    const stats = gestureService.getStats();

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
