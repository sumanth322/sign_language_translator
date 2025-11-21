# API Reference - Sign Language Translator

Complete REST API documentation for the Node.js/Express backend.

## Base URL

```
http://localhost:3000/api
```

## Response Format

All API responses follow this structure:

**Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "count": 10  // Optional, for list endpoints
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message"
}
```

## Authentication

Currently, no authentication is required. In production, implement JWT or OAuth.

---

## Rooms API

### Create Room

Create a new video call room.

**Endpoint:** `POST /api/rooms`

**Request Body:**
```json
{
  "name": "My Room",          // Optional, auto-generated if not provided
  "createdBy": "John Doe"     // Optional, defaults to "Anonymous"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "My Room",
    "createdBy": "John Doe",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "users": [],
    "isActive": true
  }
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/rooms \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Room","createdBy":"Alice"}'
```

---

### Get All Rooms

Retrieve all active rooms.

**Endpoint:** `GET /api/rooms`

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Room 1",
      "createdBy": "Alice",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "users": ["user1", "user2"],
      "isActive": true
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "name": "Room 2",
      "createdBy": "Bob",
      "createdAt": "2024-01-15T11:00:00.000Z",
      "users": ["user3"],
      "isActive": true
    }
  ]
}
```

**Example:**
```bash
curl http://localhost:3000/api/rooms
```

---

### Get Room by ID

Retrieve details of a specific room.

**Endpoint:** `GET /api/rooms/:roomId`

**Parameters:**
- `roomId` (path) - Room UUID

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "My Room",
    "createdBy": "John Doe",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "users": [],
    "isActive": true
  }
}
```

**Error Response:** `404 Not Found`
```json
{
  "success": false,
  "error": "Room not found"
}
```

**Example:**
```bash
curl http://localhost:3000/api/rooms/550e8400-e29b-41d4-a716-446655440000
```

---

### Delete Room

Delete a room and disconnect all users.

**Endpoint:** `DELETE /api/rooms/:roomId`

**Parameters:**
- `roomId` (path) - Room UUID

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Room deleted successfully"
}
```

**Example:**
```bash
curl -X DELETE http://localhost:3000/api/rooms/550e8400-e29b-41d4-a716-446655440000
```

---

### Get Room Users

Get all users currently in a room.

**Endpoint:** `GET /api/rooms/:roomId/users`

**Parameters:**
- `roomId` (path) - Room UUID

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "userId": "user-123",
      "username": "Alice",
      "socketId": "socket-abc",
      "joinedAt": "2024-01-15T10:30:00.000Z"
    },
    {
      "userId": "user-456",
      "username": "Bob",
      "socketId": "socket-def",
      "joinedAt": "2024-01-15T10:35:00.000Z"
    }
  ]
}
```

**Example:**
```bash
curl http://localhost:3000/api/rooms/550e8400-e29b-41d4-a716-446655440000/users
```

---

## Gestures API

### Recognize Gesture

Recognize a gesture from hand landmarks.

**Endpoint:** `POST /api/gestures/recognize`

**Request Body:**
```json
{
  "landmarks": [
    {"x": 0.5, "y": 0.5, "z": 0.0},
    {"x": 0.52, "y": 0.48, "z": -0.01},
    // ... 21 landmarks total (MediaPipe hand landmarks)
  ]
}
```

**Landmarks Format:**
- 21 landmarks per hand
- `x`, `y`: Normalized coordinates (0.0 to 1.0)
- `z`: Depth (negative = closer to camera)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "gesture": "Hello",
    "confidence": 0.92,
    "success": true
  }
}
```

**Error Response:** `400 Bad Request`
```json
{
  "success": false,
  "error": "Invalid landmarks data"
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/gestures/recognize \
  -H "Content-Type: application/json" \
  -d '{"landmarks":[{"x":0.5,"y":0.5,"z":0},...]}' # (21 total)
```

---

### Process Frame

Process a video frame to extract hand landmarks.

**Endpoint:** `POST /api/gestures/process-frame`

**Request:** `multipart/form-data`
- `frame` (file) - Image file (JPEG, PNG, BMP)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "handDetected": true,
    "landmarks": [
      {"x": 0.5, "y": 0.5, "z": 0.0},
      // ... 21 landmarks
    ]
  }
}
```

**No Hand Detected:**
```json
{
  "success": true,
  "data": {
    "handDetected": false,
    "landmarks": []
  }
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/gestures/process-frame \
  -F "frame=@hand_image.jpg"
```

---

### Get Gesture List

Get list of all supported gestures.

**Endpoint:** `GET /api/gestures/list`

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 32,
  "data": [
    "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
    "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z",
    "Hello", "Thanks", "Yes", "No", "Help", "Please"
  ]
}
```

**Example:**
```bash
curl http://localhost:3000/api/gestures/list
```

---

### Get Gesture Statistics

Get recognition performance statistics.

**Endpoint:** `GET /api/gestures/stats`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "totalRecognitions": 150,
    "successfulRecognitions": 132,
    "failedRecognitions": 18,
    "averageConfidence": 0.87,
    "successRate": "88.00%",
    "gestureCount": {
      "Hello": 25,
      "Thanks": 18,
      "A": 12,
      "B": 10,
      // ... other gestures
    }
  }
}
```

**Example:**
```bash
curl http://localhost:3000/api/gestures/stats
```

---

## Users API

### Create User

Create a new user session.

**Endpoint:** `POST /api/users`

**Request Body:**
```json
{
  "username": "John Doe"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440000",
    "username": "John Doe",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "isActive": true
  }
}
```

**Error Response:** `400 Bad Request`
```json
{
  "success": false,
  "error": "Username is required"
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"username":"Alice"}'
```

---

### Get User by ID

Retrieve user details.

**Endpoint:** `GET /api/users/:userId`

**Parameters:**
- `userId` (path) - User UUID

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440000",
    "username": "John Doe",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "isActive": true
  }
}
```

**Error Response:** `404 Not Found`
```json
{
  "success": false,
  "error": "User not found"
}
```

**Example:**
```bash
curl http://localhost:3000/api/users/770e8400-e29b-41d4-a716-446655440000
```

---

### Update User

Update user information.

**Endpoint:** `PUT /api/users/:userId`

**Parameters:**
- `userId` (path) - User UUID

**Request Body:**
```json
{
  "username": "Jane Doe",
  "isActive": true
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440000",
    "username": "Jane Doe",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "isActive": true
  }
}
```

**Example:**
```bash
curl -X PUT http://localhost:3000/api/users/770e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{"username":"Jane Doe"}'
```

---

### Get All Users

Retrieve all active users.

**Endpoint:** `GET /api/users`

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "id": "user1",
      "username": "Alice",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "isActive": true
    },
    {
      "id": "user2",
      "username": "Bob",
      "createdAt": "2024-01-15T10:35:00.000Z",
      "isActive": true
    }
  ]
}
```

**Example:**
```bash
curl http://localhost:3000/api/users
```

---

## Health API

### Health Check

Check server health status.

**Endpoint:** `GET /api/health`

**Response:** `200 OK`
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 3600.5,
  "environment": "development"
}
```

**Example:**
```bash
curl http://localhost:3000/api/health
```

---

## Socket.IO Events

### Client → Server Events

#### join-room
Join a video call room.

**Payload:**
```javascript
{
  roomId: "550e8400-...",
  userId: "770e8400-...",
  username: "Alice"
}
```

#### leave-room
Leave a room.

**Payload:**
```javascript
{
  roomId: "550e8400-..."
}
```

#### offer
Send WebRTC offer.

**Payload:**
```javascript
{
  offer: RTCSessionDescription,
  to: "socket-id"
}
```

#### answer
Send WebRTC answer.

**Payload:**
```javascript
{
  answer: RTCSessionDescription,
  to: "socket-id"
}
```

#### ice-candidate
Send ICE candidate.

**Payload:**
```javascript
{
  candidate: RTCIceCandidate,
  to: "socket-id"
}
```

#### gesture-detected
Broadcast detected gesture.

**Payload:**
```javascript
{
  gesture: "Hello",
  confidence: 0.92,
  roomId: "550e8400-..."
}
```

### Server → Client Events

#### room-users
List of users in room (sent on join).

**Payload:**
```javascript
[
  {
    userId: "user1",
    username: "Alice",
    socketId: "socket-abc",
    joinedAt: Date
  }
]
```

#### user-connected
New user joined room.

**Payload:**
```javascript
{
  userId: "user2",
  username: "Bob",
  socketId: "socket-def"
}
```

#### user-disconnected
User left room.

**Payload:**
```javascript
{
  userId: "user2",
  username: "Bob"
}
```

#### gesture-received
Gesture from peer.

**Payload:**
```javascript
{
  gesture: "Hello",
  confidence: 0.92,
  userId: "user1",
  username: "Alice",
  timestamp: Date
}
```

---

## Error Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Invalid input |
| 404 | Not Found - Resource doesn't exist |
| 500 | Internal Server Error |

---

## Rate Limiting

Currently not implemented. In production, consider:
- 100 requests/minute per IP for API endpoints
- Unlimited for WebSocket connections
- Use `express-rate-limit` middleware

---

## CORS

Allowed origins configured in `.env`:
```
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com
```

---

## Testing with Postman

Import this collection:

```json
{
  "info": {
    "name": "Sign Language Translator API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Create Room",
      "request": {
        "method": "POST",
        "url": "http://localhost:3000/api/rooms",
        "body": {
          "mode": "raw",
          "raw": "{\"name\":\"Test Room\",\"createdBy\":\"Tester\"}"
        }
      }
    }
  ]
}
```

---

**For more examples, see the [QUICKSTART.md](QUICKSTART.md) guide.**
