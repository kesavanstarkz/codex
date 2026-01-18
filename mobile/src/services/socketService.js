/**
 * Socket.IO Client Service for Real-time Communication
 * Handles WebSocket connections for chat and call events
 * Note: Video calls now use JitsiMeet (no WebRTC signaling needed)
 */
import io from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Get API base URL (same as api.js)
const getBaseURL = () => {
  const COMPUTER_IP = '192.168.1.4';
  if (Platform.OS === 'android' || Platform.OS === 'ios') {
    return `http://${COMPUTER_IP}:8000`;
  }
  return 'http://localhost:8000';
};

let socket = null;

/**
 * Initialize and connect to Socket.IO server
 * @param {string} token - JWT authentication token
 * @returns {Promise<object>} Socket.IO client instance
 */
export const connectSocket = async (token) => {
  try {
    if (socket && socket.connected) {
      return socket;
    }

    const baseURL = getBaseURL();
    
    socket = io(baseURL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      auth: {
        token: token
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      console.log('✅ Socket.IO connected:', socket.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('❌ Socket.IO disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
      console.error('❌ Socket.IO connection error:', error);
    });

    return socket;
  } catch (error) {
    console.error('Error connecting to Socket.IO:', error);
    throw error;
  }
};

/**
 * Get current socket instance
 */
export const getSocket = () => {
  return socket;
};

/**
 * Disconnect from Socket.IO server
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log('🔌 Socket.IO disconnected');
  }
};

/**
 * Join a consultation room
 * @param {string} consultationId - Consultation ID
 * @param {string} userId - Current user ID
 */
export const joinRoom = (consultationId, userId) => {
  if (!socket || !socket.connected) {
    throw new Error('Socket not connected');
  }

  socket.emit('join-room', {
    consultationId,
    userId
  });
};

/**
 * Leave a consultation room
 * @param {string} consultationId - Consultation ID
 * @param {string} userId - Current user ID
 */
export const leaveRoom = (consultationId, userId) => {
  if (socket && socket.connected) {
    socket.emit('leave-room', {
      consultationId,
      userId
    });
  }
};

// WebRTC functions removed - JitsiMeet handles signaling internally

/**
 * Send chat message
 * @param {string} consultationId - Consultation ID
 * @param {string} userId - Current user ID
 * @param {string} message - Message text
 */
export const sendChatMessage = (consultationId, userId, message) => {
  if (socket && socket.connected) {
    socket.emit('chat-message', {
      consultationId,
      userId,
      message,
      messageType: 'text'
    });
  }
};

/**
 * End call
 * @param {string} consultationId - Consultation ID
 * @param {string} userId - Current user ID
 */
export const endCall = (consultationId, userId) => {
  if (socket && socket.connected) {
    socket.emit('end-call', {
      consultationId,
      userId
    });
  }
};

/**
 * Setup event listeners
 * @param {function} onChatMessage - Handler for receiving chat message
 * @param {function} onUserJoined - Handler for user joined event
 * @param {function} onUserLeft - Handler for user left event
 * @param {function} onCallEnded - Handler for call ended event
 * @param {function} onError - Handler for errors
 */
export const setupSocketListeners = ({
  onChatMessage,
  onUserJoined,
  onUserLeft,
  onCallEnded,
  onError
}) => {
  if (!socket) return;

  socket.on('chat-message', (data) => {
    console.log('💬 Received chat message:', data);
    if (onChatMessage) onChatMessage(data);
  });

  socket.on('user-joined', (data) => {
    console.log('👤 User joined:', data);
    if (onUserJoined) onUserJoined(data);
  });

  socket.on('user-left', (data) => {
    console.log('👋 User left:', data);
    if (onUserLeft) onUserLeft(data);
  });

  socket.on('call-ended', (data) => {
    console.log('📞 Call ended:', data);
    if (onCallEnded) onCallEnded(data);
  });

  socket.on('error', (data) => {
    console.error('❌ Socket error:', data);
    if (onError) onError(data);
  });
};

/**
 * Remove all event listeners
 */
export const removeSocketListeners = () => {
  if (!socket) return;

  socket.off('chat-message');
  socket.off('user-joined');
  socket.off('user-left');
  socket.off('call-ended');
  socket.off('error');
};
