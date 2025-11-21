#!/usr/bin/env python3
"""
Python script to process video frames and extract hand landmarks
Called by Node.js backend via child_process
"""

import sys
import json
import cv2
import numpy as np
import os

def process_frame(frame_path):
    """Process a video frame and extract hand landmarks"""
    try:
        import mediapipe as mp
        
        # Suppress warnings
        os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
        
        # Initialize MediaPipe
        mp_hands = mp.solutions.hands
        hands = mp_hands.Hands(
            static_image_mode=True,
            max_num_hands=1,
            min_detection_confidence=0.7,
            min_tracking_confidence=0.5
        )
        
        # Read image
        image = cv2.imread(frame_path)
        if image is None:
            raise ValueError(f'Failed to read image: {frame_path}')
        
        # Convert to RGB
        image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Process image
        results = hands.process(image_rgb)
        
        # Extract landmarks
        if results.multi_hand_landmarks:
            landmarks = []
            for hand_landmarks in results.multi_hand_landmarks:
                for landmark in hand_landmarks.landmark:
                    landmarks.append({
                        'x': float(landmark.x),
                        'y': float(landmark.y),
                        'z': float(landmark.z)
                    })
            
            result = {
                'success': True,
                'landmarks': landmarks,
                'handDetected': True
            }
        else:
            result = {
                'success': True,
                'landmarks': [],
                'handDetected': False
            }
        
        # Clean up
        hands.close()
        
        # Remove temporary file
        if os.path.exists(frame_path):
            os.remove(frame_path)
        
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
        print(json.dumps({'error': 'Usage: process_frame.py <frame_path>'}), file=sys.stderr)
        sys.exit(1)
    
    frame_path = sys.argv[1]
    process_frame(frame_path)
