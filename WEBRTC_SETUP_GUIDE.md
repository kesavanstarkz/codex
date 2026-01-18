# WebRTC Video Calling & Messaging Setup Guide

This guide explains how to set up and use the WebRTC video calling and real-time messaging features in the React Native healthcare app.

## 📋 Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Usage](#usage)
5. [WebRTC Flow](#webrtc-flow)
6. [STUN/TURN Servers](#stunturn-servers)
7. [Troubleshooting](#troubleshooting)

## 🏗️ Architecture Overview

### Components

1. **Backend Signaling Server (Socket.IO)**
   - Handles WebRTC offer/answer exchange
   - Manages ICE candidate exchange
   - Real-time chat message broadcasting
   - Room-based session management

2. **WebRTC Service**
   - Peer connection management
   - Media stream handling
   - Camera/microphone controls
   - ICE server configuration

3. **Frontend (React Native)**
   - Video call UI components
   - Real-time chat interface
   - Socket.IO client connection
   - WebRTC peer connection management

### Communication Flow

```
[Doctor]                    [Signaling Server]                    [Patient]
   |                                |                                 |
   |--- Join Room ----------------->|                                 |
   |                                |                                 |
   |                                |<--- Join Room ------------------|
   |                                |                                 |
   |--- Get Media (camera/audio)    |                                 |
   |                                |                                 |
   |--- Create Offer -------------->|                                 |
   |                                |                                 |
   |                                |-------- Offer ------------------>|
   |                                |                                 |
   |                                |<-------- Answer -----------------|
   |<--- Answer --------------------|                                 |
   |                                |                                 |
   |--- ICE Candidate ------------->|                                 |
   |                                |-------- ICE Candidate ---------->|
   |                                |                                 |
   |<=== P2P Video/Audio Connection ===>                              |
   |                                |                                 |
   |--- Chat Message -------------->|                                 |
   |                                |-------- Chat Message ----------->|
```

## 📦 Installation

### Backend Dependencies

Already included in `backend/requirements.txt`:
- `websockets==12.0`
- `python-socketio==5.10.0`

### Frontend Dependencies

Add to `mobile/package.json` (already added):

```json
{
  "dependencies": {
    "react-native-webrtc": "^124.0.0",
    "socket.io-client": "^4.7.5"
  }
}
```

Install dependencies:

```bash
cd mobile
npm install
```

### iOS Setup

For iOS, you need to add camera and microphone permissions:

1. Open `mobile/app.json` (or `Info.plist` for bare React Native)
2. Add permissions:

```json
{
  "expo": {
    "ios": {
      "infoPlist": {
        "NSCameraUsageDescription": "This app needs access to camera for video consultations",
        "NSMicrophoneUsageDescription": "This app needs access to microphone for video consultations"
      }
    }
  }
}
```

### Android Setup

For Android, permissions are automatically handled by `react-native-webrtc`.

## ⚙️ Configuration

### Backend Configuration

1. **Environment Variables** (`.env`):

```env
# Optional: TURN server configuration (for production)
TURN_SERVER_URL=turn:your-turn-server.com:3478
TURN_USERNAME=your-turn-username
TURN_CREDENTIAL=your-turn-password
```

2. **Start Backend Server**:

```bash
cd backend
python main.py
# Or
uvicorn main:app --host 0.0.0.0 --port 8000
```

The Socket.IO server runs on the same port (8000) at `/socket.io/`.

### Frontend Configuration

Update `mobile/src/config/api.js` to match your backend URL:

```javascript
const COMPUTER_IP = '192.168.1.4'; // Your computer's IP
API_BASE_URL = `http://${COMPUTER_IP}:8000`;
```

Update `mobile/src/services/socketService.js` with the same IP:

```javascript
const getBaseURL = () => {
  const COMPUTER_IP = '192.168.1.4';
  // ...
};
```

## 🚀 Usage

### Starting a Video Call

1. Navigate to Consultations screen
2. Tap on a scheduled or in-progress consultation
3. Tap "Join Video Call" button
4. Grant camera and microphone permissions when prompted

### During a Call

- **Toggle Video**: Tap video camera icon to turn video on/off
- **Toggle Audio**: Tap microphone icon to mute/unmute
- **Switch Camera**: Tap flip camera icon to switch front/back camera
- **Open Chat**: Tap chat icon to open messaging panel
- **End Call**: Tap red end call button

### Sending Messages

1. Tap chat icon during call
2. Type your message
3. Tap send button (or press Enter)
4. Messages are sent in real-time and saved to database

## 🔄 WebRTC Flow

### 1. Connection Setup

```javascript
// Connect to Socket.IO
const socket = await connectSocket(token);

// Join consultation room
joinRoom(consultationId, userId);
```

### 2. Media Acquisition

```javascript
// Get user media (camera + microphone)
const localStream = await getUserMedia({
  audio: true,
  video: { facingMode: 'user' }
});
```

### 3. Peer Connection Creation

```javascript
// Create peer connection with ICE servers
const peerConnection = createPeerConnection(iceServers);

// Add local stream
addStream(peerConnection, localStream);
```

### 4. Offer/Answer Exchange

**Caller (Doctor) Side:**
```javascript
// Create and send offer
const offer = await createOffer(peerConnection);
sendOffer(consultationId, userId, offer);
```

**Receiver (Patient) Side:**
```javascript
// Receive offer and create answer
handleRemoteOffer(data) {
  const answer = await createAnswer(peerConnection, data.offer);
  sendAnswer(consultationId, userId, answer);
}
```

### 5. ICE Candidate Exchange

```javascript
// Listen for local ICE candidates
peerConnection.addEventListener('icecandidate', (event) => {
  if (event.candidate) {
    sendIceCandidate(consultationId, userId, event.candidate);
  }
});

// Handle remote ICE candidates
handleRemoteIceCandidate(data) {
  addIceCandidate(peerConnection, data.candidate);
}
```

### 6. Media Stream Reception

```javascript
// Listen for remote stream
peerConnection.addEventListener('track', (event) => {
  if (event.streams[0]) {
    setRemoteStream(event.streams[0]);
  }
});
```

## 🌐 STUN/TURN Servers

### STUN Servers (Default)

Free Google STUN servers are used by default:
- `stun:stun.l.google.com:19302`
- `stun:stun1.l.google.com:19302`
- `stun:stun2.l.google.com:19302`

### TURN Servers (Production)

For production, use a TURN server to handle:
- Clients behind NAT/firewalls
- Strict network configurations
- Corporate networks

**Recommended TURN Providers:**
1. **Twilio** - https://www.twilio.com/stun-turn
2. **Metered** - https://www.metered.ca/tools/openrelay/
3. **Self-hosted** - Use `coturn` server

**Configuration:**
```env
TURN_SERVER_URL=turn:your-turn-server.com:3478
TURN_USERNAME=your-username
TURN_CREDENTIAL=your-password
```

### Why TURN is Needed

- **STUN** only helps discover your public IP
- **TURN** relays media traffic when direct P2P connection fails
- Required for ~20% of connections (NAT traversal issues)

## 🔐 Security Features

1. **Authentication**: JWT token required for Socket.IO connection
2. **Room-based Access**: Users can only join rooms for consultations they're part of
3. **Encryption**: WebRTC automatically encrypts all media (DTLS/SRTP)
4. **Authorization**: Backend verifies user permissions before allowing room join

## 📱 Mobile-Specific Considerations

### React Native WebRTC

- Uses native WebRTC implementation
- Requires camera/microphone permissions
- Handles platform-specific media handling

### Performance Tips

1. **Limit Video Resolution**: Use 640x480 or lower for mobile
2. **Battery Optimization**: Disable video when not needed
3. **Network Usage**: Monitor data consumption
4. **Memory Management**: Properly cleanup streams on unmount

## 🐛 Troubleshooting

### Common Issues

#### 1. Camera/Microphone Not Working

**Symptoms**: Black screen or no audio

**Solutions**:
- Check permissions in device settings
- Restart the app
- Check if another app is using camera/mic

#### 2. Connection Failed

**Symptoms**: "Connection failed" or unable to see remote video

**Solutions**:
- Check network connectivity
- Verify Socket.IO connection
- Check ICE server configuration
- Try using TURN server

#### 3. One-Way Video/Audio

**Symptoms**: Only one side can see/hear

**Solutions**:
- Check if both users granted permissions
- Verify offer/answer exchange completed
- Check ICE candidate exchange
- Check network firewall settings

#### 4. High Latency

**Symptoms**: Delay in video/audio

**Solutions**:
- Use TURN server closer to users
- Reduce video resolution
- Check network bandwidth
- Optimize codec settings

#### 5. Socket.IO Connection Failed

**Symptoms**: Can't connect to signaling server

**Solutions**:
- Verify backend is running
- Check IP address in config
- Verify token is valid
- Check firewall allows port 8000

### Debug Mode

Enable logging in `socketService.js` and `webrtcService.js`:

```javascript
// Already enabled with console.log statements
console.log('✅ Socket.IO connected:', socket.id);
console.log('📤 Created offer:', offer);
```

### Testing Checklist

- [ ] Both users can connect to Socket.IO
- [ ] Both users can join the same room
- [ ] Offer/answer exchange completes
- [ ] ICE candidates are exchanged
- [ ] Both users can see remote video
- [ ] Both users can hear remote audio
- [ ] Chat messages are sent/received
- [ ] Camera switching works
- [ ] Mute/unmute works
- [ ] Call can be ended properly

## 📚 Additional Resources

- [WebRTC Documentation](https://webrtc.org/)
- [React Native WebRTC](https://github.com/react-native-webrtc/react-native-webrtc)
- [Socket.IO Documentation](https://socket.io/docs/v4/)
- [WebRTC Best Practices](https://webrtc.org/getting-started/overview)

## 🎯 Next Steps

1. **Production Deployment**:
   - Set up TURN server
   - Use HTTPS/WSS for signaling
   - Implement proper error handling
   - Add analytics/monitoring

2. **Features to Add**:
   - Screen sharing
   - Recording capabilities
   - Multiple participants
   - File sharing in chat
   - Push notifications

3. **Optimization**:
   - Adaptive bitrate
   - Network quality detection
   - Bandwidth optimization
   - Better error recovery

---

For issues or questions, check the backend logs and frontend console for detailed error messages.
