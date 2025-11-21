# System Architecture

## Overview Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT BROWSER                          │
│                                                                 │
│  ┌──────────────┐    ┌──────────────┐    ┌─────────────────┐  │
│  │  index.html  │    │  room.html   │    │  WebRTC API     │  │
│  │  (Home Page) │    │ (Video Call) │    │  (P2P Video)    │  │
│  └──────┬───────┘    └──────┬───────┘    └────────┬────────┘  │
│         │                   │                      │           │
│         │ REST API          │ Socket.IO            │ WebRTC    │
│         │ (Fetch)           │ (Events)             │ Streams   │
└─────────┼───────────────────┼──────────────────────┼───────────┘
          │                   │                      │
          ▼                   ▼                      │
┌─────────────────────────────────────────────────────────────────┐
│                     NODE.JS SERVER                              │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                     server.js                             │  │
│  │                (Express + Socket.IO)                      │  │
│  └───┬──────────────────────────────────────────────────────┘  │
│      │                                                          │
│      ├─────────┬─────────────┬─────────────┬──────────────┐   │
│      │         │             │             │              │   │
│  ┌───▼────┐ ┌──▼──────┐ ┌───▼──────┐ ┌────▼─────┐ ┌──────▼──┐│
│  │ Routes │ │Controllers│ │Services │ │Middleware│ │ Sockets ││
│  └───┬────┘ └──┬──────┘ └───┬──────┘ └────┬─────┘ └──────┬──┘│
│      │         │             │             │              │   │
│  ┌───▼─────────▼─────────────▼─────────────▼──────────────▼──┐│
│  │                                                            ││
│  │  roomRoutes        roomController      gestureService     ││
│  │  gestureRoutes     gestureController   upload             ││
│  │  userRoutes        userController      socketHandler      ││
│  │                                                            ││
│  └────────────────────────────┬───────────────────────────────┘│
│                               │                                │
│                               │ child_process.spawn()          │
│                               ▼                                │
└─────────────────────────────────────────────────────────────────┘
                                │
                                │
┌───────────────────────────────▼─────────────────────────────────┐
│                      PYTHON ML SERVICE                          │
│                                                                 │
│  ┌──────────────────────┐    ┌──────────────────────┐          │
│  │ recognize_gesture.py │    │ process_frame.py     │          │
│  │                      │    │                      │          │
│  │  - Load TF Model     │    │  - MediaPipe Hands   │          │
│  │  - Extract Features  │    │  - Extract Landmarks │          │
│  │  - Predict Gesture   │    │  - Return JSON       │          │
│  │  - Return JSON       │    │                      │          │
│  └──────────┬───────────┘    └──────────┬───────────┘          │
│             │                           │                      │
│             ▼                           ▼                      │
│  ┌─────────────────────┐    ┌─────────────────────┐          │
│  │  TensorFlow Model   │    │  MediaPipe Hands    │          │
│  │  (CNN Classifier)   │    │  (Hand Tracking)    │          │
│  └─────────┬───────────┘    └─────────┬───────────┘          │
│            │                           │                      │
│            ▼                           ▼                      │
│  ┌─────────────────────────────────────────────────┐         │
│  │              ML Models Directory                │         │
│  │  - sign_language_model.h5 (88% accuracy)       │         │
│  │  - label_encoder.pkl (32 gestures)             │         │
│  └─────────────────────────────────────────────────┘         │
└─────────────────────────────────────────────────────────────────┘
```

## Request Flow Diagrams

### 1. Create Room Flow

```
Client                 Express Server           In-Memory Storage
  │                          │                          │
  │  POST /api/rooms         │                          │
  ├─────────────────────────►│                          │
  │                          │                          │
  │                          │  Generate UUID           │
  │                          │                          │
  │                          │  Create room object      │
  │                          │                          │
  │                          │  Store room              │
  │                          ├─────────────────────────►│
  │                          │                          │
  │                          │  Confirm storage         │
  │                          │◄─────────────────────────┤
  │                          │                          │
  │  201 Created (room data) │                          │
  │◄─────────────────────────┤                          │
  │                          │                          │
```

### 2. WebRTC Video Call Flow

```
Client A              Socket.IO Server           Client B
  │                          │                          │
  │  join-room               │                          │
  ├─────────────────────────►│                          │
  │                          │                          │
  │                          │  user-connected          │
  │                          ├─────────────────────────►│
  │                          │                          │
  │  Create RTCPeerConnection│                          │
  │                          │                          │
  │  offer (SDP)             │                          │
  ├─────────────────────────►│                          │
  │                          │  offer (SDP)             │
  │                          ├─────────────────────────►│
  │                          │                          │
  │                          │  Create RTCPeerConnection│
  │                          │                          │
  │                          │  answer (SDP)            │
  │                          │◄─────────────────────────┤
  │  answer (SDP)            │                          │
  │◄─────────────────────────┤                          │
  │                          │                          │
  │  ICE candidates          │  ICE candidates          │
  │◄────────────────────────►│◄────────────────────────►│
  │                          │                          │
  │                     P2P Video Stream                │
  │◄═══════════════════════════════════════════════════►│
  │                                                      │
```

### 3. Gesture Recognition Flow

```
Client              Node.js Server          Python Service          ML Model
  │                      │                        │                    │
  │  Capture frame       │                        │                    │
  │  (via MediaPipe)     │                        │                    │
  │                      │                        │                    │
  │  Extract landmarks   │                        │                    │
  │                      │                        │                    │
  │  POST /api/gestures/ │                        │                    │
  │  recognize           │                        │                    │
  ├─────────────────────►│                        │                    │
  │                      │                        │                    │
  │                      │  spawn('python',       │                    │
  │                      │  'recognize_gesture')  │                    │
  │                      ├───────────────────────►│                    │
  │                      │                        │                    │
  │                      │                        │  Load model        │
  │                      │                        ├───────────────────►│
  │                      │                        │                    │
  │                      │                        │  Extract features  │
  │                      │                        │                    │
  │                      │                        │  Predict           │
  │                      │                        ├───────────────────►│
  │                      │                        │                    │
  │                      │                        │  Probabilities     │
  │                      │                        │◄───────────────────┤
  │                      │                        │                    │
  │                      │  JSON result           │                    │
  │                      │  {gesture, confidence} │                    │
  │                      │◄───────────────────────┤                    │
  │                      │                        │                    │
  │  200 OK (result)     │                        │                    │
  │◄─────────────────────┤                        │                    │
  │                      │                        │                    │
  │  Emit to Socket.IO   │                        │                    │
  │  (gesture-detected)  │                        │                    │
  ├─────────────────────►│                        │                    │
  │                      │                        │                    │
  │                      │  Broadcast to room     │                    │
  │                      │  (gesture-received)    │                    │
  │                      │                        │                    │
```

## Component Architecture

### Backend Components

```
┌────────────────────────────────────────────────────────────────┐
│                         src/server.js                          │
│                    (Application Entry Point)                   │
└───────────────────────────┬────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   Routes     │    │ Middleware   │    │   Sockets    │
│              │    │              │    │              │
│ - rooms      │    │ - helmet     │    │ - join-room  │
│ - gestures   │    │ - cors       │    │ - offer      │
│ - users      │    │ - morgan     │    │ - answer     │
│              │    │ - upload     │    │ - ice-       │
│              │    │ - body-      │    │   candidate  │
│              │    │   parser     │    │ - gesture-   │
│              │    │              │    │   detected   │
└──────┬───────┘    └──────────────┘    └──────────────┘
       │
       ▼
┌──────────────┐
│ Controllers  │
│              │
│ - room       │───┐
│ - gesture    │   │
│ - user       │   │
└──────────────┘   │
                   │
                   ▼
            ┌──────────────┐
            │   Services   │
            │              │
            │ - gesture    │
            │   Service    │
            │              │
            └──────┬───────┘
                   │
                   ▼
            ┌──────────────┐
            │ child_process│
            │              │
            │ Python ML    │
            └──────────────┘
```

### Data Flow

```
┌──────────────────────────────────────────────────────────────┐
│                      HTTP REQUEST                            │
└────────────────────────┬─────────────────────────────────────┘
                         │
                         ▼
                  ┌──────────────┐
                  │  Middleware  │
                  │  Pipeline    │
                  │              │
                  │  1. helmet   │  Security headers
                  │  2. cors     │  CORS handling
                  │  3. morgan   │  Logging
                  │  4. bodyParse│  JSON parsing
                  └──────┬───────┘
                         │
                         ▼
                  ┌──────────────┐
                  │   Routes     │
                  │   Matching   │
                  └──────┬───────┘
                         │
                         ▼
                  ┌──────────────┐
                  │  Controller  │
                  │  Function    │
                  └──────┬───────┘
                         │
                         ▼
                  ┌──────────────┐
                  │   Service    │
                  │   Layer      │
                  └──────┬───────┘
                         │
                         ▼
              ┌──────────┴──────────┐
              │                     │
              ▼                     ▼
       ┌─────────────┐      ┌─────────────┐
       │  In-Memory  │      │   Python    │
       │  Storage    │      │   ML Script │
       └─────────────┘      └─────────────┘
              │                     │
              └──────────┬──────────┘
                         │
                         ▼
                  ┌──────────────┐
                  │   Response   │
                  │     JSON     │
                  └──────────────┘
```

## Technology Stack Layers

```
┌──────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                        │
│                                                              │
│  HTML5  │  CSS3  │  JavaScript  │  WebRTC  │  Socket.IO     │
└──────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYER                         │
│                                                              │
│  Express.js  │  Socket.IO  │  REST API  │  Routing          │
└──────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                     BUSINESS LOGIC LAYER                     │
│                                                              │
│  Controllers  │  Services  │  Validation  │  Error Handling │
└──────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                    INTEGRATION LAYER                         │
│                                                              │
│  child_process  │  Python Bridge  │  File Upload            │
└──────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                    MACHINE LEARNING LAYER                    │
│                                                              │
│  TensorFlow  │  MediaPipe  │  OpenCV  │  NumPy              │
└──────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                       DATA LAYER                             │
│                                                              │
│  In-Memory (Maps)  │  Model Files (.h5, .pkl)               │
└──────────────────────────────────────────────────────────────┘
```

## Deployment Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                         CLOUD PLATFORM                         │
│                    (AWS / Azure / Heroku)                      │
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │                    Load Balancer                         │ │
│  └────────────┬────────────────────────┬────────────────────┘ │
│               │                        │                      │
│               ▼                        ▼                      │
│  ┌────────────────────┐    ┌────────────────────┐            │
│  │   Node.js Server   │    │   Node.js Server   │            │
│  │   Instance 1       │    │   Instance 2       │            │
│  │                    │    │                    │            │
│  │  - Express API     │    │  - Express API     │            │
│  │  - Socket.IO       │    │  - Socket.IO       │            │
│  └────────┬───────────┘    └────────┬───────────┘            │
│           │                         │                        │
│           └────────────┬────────────┘                        │
│                        │                                     │
│                        ▼                                     │
│           ┌────────────────────────┐                         │
│           │   Redis (Optional)     │                         │
│           │   Session Store        │                         │
│           └────────────────────────┘                         │
│                        │                                     │
│                        ▼                                     │
│           ┌────────────────────────┐                         │
│           │   Python ML Service    │                         │
│           │   (Separate Container) │                         │
│           └────────────────────────┘                         │
└────────────────────────────────────────────────────────────────┘
```

## Security Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                       SECURITY LAYERS                       │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  1. HTTPS/TLS Encryption (Transport Layer)         │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                │
│                           ▼                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  2. Helmet.js (Security Headers)                    │   │
│  │     - XSS Protection                                │   │
│  │     - Click-jacking Prevention                      │   │
│  │     - MIME Type Sniffing                            │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                │
│                           ▼                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  3. CORS (Cross-Origin Resource Sharing)            │   │
│  │     - Allowed Origins Whitelist                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                │
│                           ▼                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  4. Input Validation                                │   │
│  │     - Request Body Validation                       │   │
│  │     - File Upload Validation                        │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                │
│                           ▼                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  5. Rate Limiting (Future)                          │   │
│  │     - API Endpoint Limits                           │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## File Structure Tree

```
sign-language-translator-nodejs/
│
├── config/
│   └── config.js              # Centralized configuration
│
├── public/                    # Static frontend files
│   ├── index.html             # Home page
│   └── room.html              # Video call interface
│
├── python/                    # Python ML scripts
│   ├── recognize_gesture.py   # Gesture recognition
│   ├── process_frame.py       # Frame processing
│   └── requirements.txt       # Python dependencies
│
├── src/                       # Node.js backend
│   ├── controllers/           # Request handlers
│   │   ├── gestureController.js
│   │   ├── roomController.js
│   │   └── userController.js
│   │
│   ├── middleware/            # Express middleware
│   │   └── upload.js          # File upload config
│   │
│   ├── routes/                # API routes
│   │   ├── gestureRoutes.js
│   │   ├── roomRoutes.js
│   │   └── userRoutes.js
│   │
│   ├── services/              # Business logic
│   │   └── gestureService.js  # Python integration
│   │
│   ├── sockets/               # WebSocket handlers
│   │   └── socketHandler.js   # WebRTC signaling
│   │
│   └── server.js              # Application entry point
│
├── models/                    # ML models (user adds)
│   ├── sign_language_model.h5
│   └── label_encoder.pkl
│
├── .env.example               # Environment template
├── .gitignore                 # Git ignore rules
├── package.json               # Node dependencies
│
├── README.md                  # Main documentation
├── QUICKSTART.md              # Setup guide
├── API.md                     # API reference
├── COMPARISON.md              # Flask vs Node.js
├── SUMMARY.md                 # Project summary
├── ARCHITECTURE.md            # This file
│
├── start.bat                  # Windows startup
└── start.ps1                  # PowerShell startup
```

---

**This architecture provides:**
- ✅ Scalability through modular design
- ✅ Maintainability via separation of concerns
- ✅ Security through multiple layers
- ✅ Performance via async operations
- ✅ Flexibility for future enhancements
