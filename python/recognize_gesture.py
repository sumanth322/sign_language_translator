#!/usr/bin/env python3
"""
Python script to recognize gestures from hand landmarks
Called by Node.js backend via child_process
"""

import sys
import json
import numpy as np
import os
from pathlib import Path

def load_model():
    """Load the trained model and label encoder"""
    try:
        import tensorflow as tf
        import pickle
        
        # Suppress TensorFlow warnings
        os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
        
        # Get model paths from environment or use defaults
        model_path = os.getenv('MODEL_PATH', './models/sign_language_model.h5')
        encoder_path = os.getenv('LABEL_ENCODER_PATH', './models/label_encoder.pkl')
        
        # Load model
        model = tf.keras.models.load_model(model_path)
        
        # Load label encoder
        with open(encoder_path, 'rb') as f:
            label_encoder = pickle.load(f)
        
        return model, label_encoder
    except Exception as e:
        print(json.dumps({'error': f'Failed to load model: {str(e)}'}), file=sys.stderr)
        sys.exit(1)


def extract_features(landmarks):
    """Extract features from landmarks"""
    try:
        # Flatten landmarks
        features = []
        for landmark in landmarks:
            features.extend([landmark['x'], landmark['y'], landmark['z']])
        
        return np.array(features, dtype=np.float32)
    except Exception as e:
        print(json.dumps({'error': f'Failed to extract features: {str(e)}'}), file=sys.stderr)
        sys.exit(1)


def recognize_gesture(landmarks_data):
    """Main recognition function"""
    try:
        # Load model and encoder
        model, label_encoder = load_model()
        
        # Parse landmarks
        landmarks = json.loads(landmarks_data)
        
        # Extract features
        features = extract_features(landmarks)
        
        # Reshape for model input
        features = features.reshape(1, -1, 1)
        
        # Predict
        predictions = model.predict(features, verbose=0)
        confidence = float(np.max(predictions))
        predicted_class = int(np.argmax(predictions))
        
        # Decode gesture
        gesture = label_encoder.inverse_transform([predicted_class])[0]
        
        # Return result
        result = {
            'gesture': gesture,
            'confidence': confidence,
            'success': True
        }
        
        print(json.dumps(result))
        
    except Exception as e:
        error_result = {
            'error': str(e),
            'success': False
        }
        print(json.dumps(error_result))
        sys.exit(1)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        print(json.dumps({'error': 'Usage: recognize_gesture.py <landmarks_json>'}), file=sys.stderr)
        sys.exit(1)
    
    landmarks_data = sys.argv[1]
    recognize_gesture(landmarks_data)
