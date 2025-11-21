require('dotenv').config();

module.exports = {
  server: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development',
  },
  
  python: {
    path: process.env.PYTHON_PATH || 'python',
    scriptsPath: process.env.PYTHON_SCRIPTS_PATH || './python',
  },
  
  model: {
    modelPath: process.env.MODEL_PATH || './models/sign_language_model.h5',
    labelEncoderPath: process.env.LABEL_ENCODER_PATH || './models/label_encoder.pkl',
  },
  
  cors: {
    origins: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    credentials: true,
  },
  
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
  
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
    uploadPath: process.env.UPLOAD_PATH || './uploads',
  },
  
  session: {
    secret: process.env.SESSION_SECRET || 'default-secret-change-in-production',
  },
  
  webrtc: {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
    ],
  },
  
  gestures: {
    confidenceThreshold: 0.7,
    smoothingWindow: 5,
    maxGestures: 32,
  },
};
