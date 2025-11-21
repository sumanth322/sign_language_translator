const { spawn } = require('child_process');
const path = require('path');
const config = require('../../config/config');

// Statistics tracking
const stats = {
  totalRecognitions: 0,
  successfulRecognitions: 0,
  failedRecognitions: 0,
  averageConfidence: 0,
  gestureCount: {},
};

/**
 * Recognize gesture from hand landmarks using Python ML model
 */
exports.recognizeGesture = async (landmarks) => {
  return new Promise((resolve, reject) => {
    const pythonScript = path.join(config.python.scriptsPath, 'recognize_gesture.py');
    
    const pythonProcess = spawn(config.python.path, [
      pythonScript,
      JSON.stringify(landmarks),
    ]);

    let outputData = '';
    let errorData = '';

    pythonProcess.stdout.on('data', (data) => {
      outputData += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      errorData += data.toString();
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        stats.totalRecognitions++;
        stats.failedRecognitions++;
        return reject(new Error(`Python script failed: ${errorData}`));
      }

      try {
        const result = JSON.parse(outputData);
        
        // Update statistics
        stats.totalRecognitions++;
        stats.successfulRecognitions++;
        stats.averageConfidence = 
          (stats.averageConfidence * (stats.successfulRecognitions - 1) + result.confidence) / 
          stats.successfulRecognitions;
        
        if (result.gesture) {
          stats.gestureCount[result.gesture] = (stats.gestureCount[result.gesture] || 0) + 1;
        }

        resolve(result);
      } catch (error) {
        stats.totalRecognitions++;
        stats.failedRecognitions++;
        reject(new Error(`Failed to parse Python output: ${error.message}`));
      }
    });
  });
};

/**
 * Process video frame for gesture detection
 */
exports.processFrame = async (framePath) => {
  return new Promise((resolve, reject) => {
    const pythonScript = path.join(config.python.scriptsPath, 'process_frame.py');
    
    const pythonProcess = spawn(config.python.path, [
      pythonScript,
      framePath,
    ]);

    let outputData = '';
    let errorData = '';

    pythonProcess.stdout.on('data', (data) => {
      outputData += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      errorData += data.toString();
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        return reject(new Error(`Frame processing failed: ${errorData}`));
      }

      try {
        const result = JSON.parse(outputData);
        resolve(result);
      } catch (error) {
        reject(new Error(`Failed to parse frame processing output: ${error.message}`));
      }
    });
  });
};

/**
 * Get list of supported gestures
 */
exports.getSupportedGestures = () => {
  return [
    'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
    'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
    'Hello', 'Thanks', 'Yes', 'No', 'Help', 'Please',
  ];
};

/**
 * Get gesture recognition statistics
 */
exports.getStats = () => {
  return {
    ...stats,
    successRate: stats.totalRecognitions > 0 
      ? (stats.successfulRecognitions / stats.totalRecognitions * 100).toFixed(2) + '%'
      : '0%',
  };
};

/**
 * Reset statistics
 */
exports.resetStats = () => {
  stats.totalRecognitions = 0;
  stats.successfulRecognitions = 0;
  stats.failedRecognitions = 0;
  stats.averageConfidence = 0;
  stats.gestureCount = {};
};
