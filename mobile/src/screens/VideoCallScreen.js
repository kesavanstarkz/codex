import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../config/api';
import { useAuth } from '../context/AuthContext';
import {
  connectSocket,
  disconnectSocket,
  joinRoom,
  leaveRoom,
  sendChatMessage,
  endCall,
  setupSocketListeners,
  removeSocketListeners,
} from '../services/socketService';

export default function VideoCallScreen({ route, navigation }) {
  const { consultationId, userId, otherUserId } = route.params;
  const { user } = useAuth();
  
  const webViewRef = useRef(null);
  const socketRef = useRef(null);
  
  // UI state
  const [callStatus, setCallStatus] = useState('connecting');
  const [inCall, setInCall] = useState(true);
  
  // Chat state
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  
  // Generate unique room name for JitsiMeet
  const roomName = `consultation-${consultationId}`;
  // Use actual user name if available, otherwise fallback to User-{id}
  const userDisplayName = user?.name || user?.email?.split('@')[0] || `User-${userId}`;

  useEffect(() => {
    initializeCall();

    return () => {
      cleanup();
    };
  }, []);

  const initializeCall = async () => {
    try {
      // Get token
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'Authentication required');
        navigation.goBack();
        return;
      }

      // Connect to Socket.IO for chat
      const socket = await connectSocket(token);
      socketRef.current = socket;

      // Setup event listeners for chat
      setupSocketListeners({
        onChatMessage: handleChatMessage,
        onUserJoined: handleUserJoined,
        onUserLeft: handleUserLeft,
        onCallEnded: handleCallEnded,
        onError: handleSocketError,
      });

      // Join room
      joinRoom(consultationId, userId);
      setCallStatus('connected');
      setInCall(true);

    } catch (error) {
      console.error('Error initializing call:', error);
      Alert.alert('Error', 'Failed to initialize video call');
      navigation.goBack();
    }
  };

  const handleUserJoined = (data) => {
    console.log('User joined:', data);
  };

  const handleUserLeft = (data) => {
    console.log('User left:', data);
    Alert.alert('Call Ended', 'The other participant left the call', [
      { text: 'OK', onPress: () => handleEndCall() },
    ]);
  };

  const handleCallEnded = (data) => {
    Alert.alert('Call Ended', 'The call has ended', [
      { text: 'OK', onPress: () => handleEndCall() },
    ]);
  };

  const handleSocketError = (error) => {
    console.error('Socket error:', error);
    Alert.alert('Connection Error', error.message || 'Connection failed');
  };

  const handleChatMessage = (data) => {
    setMessages((prev) => [...prev, data]);
  };

  const handleSendMessage = () => {
    if (messageText.trim()) {
      sendChatMessage(consultationId, userId, messageText.trim());
      setMessageText('');
    }
  };

  const handleEndCall = async () => {
    try {
      endCall(consultationId, userId);
      cleanup();
      navigation.goBack();
    } catch (error) {
      console.error('Error ending call:', error);
      cleanup();
      navigation.goBack();
    }
  };

  const cleanup = () => {
    // Remove socket listeners
    removeSocketListeners();

    // Leave room
    leaveRoom(consultationId, userId);

    // Disconnect socket
    disconnectSocket();
    
    setInCall(false);
  };

  // Generate Jitsi Meet URL
  const getJitsiMeetURL = () => {
    const baseURL = 'https://meet.jit.si';
    const room = encodeURIComponent(roomName);
    const displayName = encodeURIComponent(userDisplayName);
    const config = {
      startWithAudioMuted: false,
      startWithVideoMuted: false,
      userInfo: {
        displayName: userDisplayName,
        email: `user${userId}@curex.app`,
      },
      interfaceConfig: {
        TOOLBAR_BUTTONS: [
          'microphone', 'camera', 'closedcaptions', 'desktop', 'fullscreen',
          'fodeviceselection', 'hangup', 'profile', 'chat', 'recording',
          'livestreaming', 'etherpad', 'sharedvideo', 'settings', 'raisehand',
          'videoquality', 'filmstrip', 'invite', 'feedback', 'stats', 'shortcuts',
          'tileview', 'videobackgroundblur', 'download', 'help', 'mute-everyone',
        ],
        SETTINGS_SECTIONS: ['devices', 'language', 'moderator', 'profile'],
        DEFAULT_BACKGROUND: '#474747',
      },
    };

    const configString = encodeURIComponent(JSON.stringify(config));
    return `${baseURL}/${room}?userInfo.displayName=${displayName}&config=${configString}`;
  };

  const handleWebViewMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      console.log('Jitsi Meet event:', data);
      
      if (data.event === 'ready') {
        setCallStatus('connected');
      } else if (data.event === 'participantJoined') {
        console.log('Participant joined:', data);
      } else if (data.event === 'participantLeft') {
        console.log('Participant left:', data);
      } else if (data.event === 'videoConferenceLeft') {
        handleEndCall();
      }
    } catch (error) {
      console.error('Error parsing WebView message:', error);
    }
  };

  const injectJitsiScript = `
    (function() {
      window.addEventListener('message', function(event) {
        if (event.data && typeof event.data === 'object') {
          window.ReactNativeWebView.postMessage(JSON.stringify(event.data));
        }
      });
      
      // Listen for Jitsi Meet events
      if (window.JitsiMeetJS) {
        window.JitsiMeetJS.ready.then(function() {
          window.ReactNativeWebView.postMessage(JSON.stringify({ event: 'ready' }));
        });
      }
    })();
    true;
  `;

  const renderMessage = ({ item }) => (
    <View
      style={[
        styles.messageContainer,
        item.senderId === userId ? styles.myMessage : styles.otherMessage,
      ]}
    >
      <Text style={[
        styles.messageText,
        item.senderId === userId && styles.myMessageText
      ]}>
        {item.message}
      </Text>
      <Text style={styles.messageTime}>
        {new Date(item.createdAt).toLocaleTimeString()}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {inCall && (
        <WebView
          ref={webViewRef}
          source={{ uri: getJitsiMeetURL() }}
          style={styles.webview}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          onMessage={handleWebViewMessage}
          injectedJavaScript={injectJitsiScript}
          allowsInlineMediaPlayback={true}
          mediaPlaybackRequiresUserAction={false}
          onError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            console.error('WebView error:', nativeEvent);
            Alert.alert('Connection Error', 'Failed to load video call');
          }}
          onHttpError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            console.error('WebView HTTP error:', nativeEvent);
          }}
        />
      )}

      {/* Chat Button - Floating */}
      <TouchableOpacity
        style={styles.chatButton}
        onPress={() => setShowChat(true)}
      >
        <Icon name="chat" size={24} color="#fff" />
      </TouchableOpacity>

      {/* Chat Modal */}
      <Modal
        visible={showChat}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowChat(false)}
      >
        <KeyboardAvoidingView
          style={styles.chatModalContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.chatContainer}>
            <View style={styles.chatHeader}>
              <Text style={styles.chatTitle}>Chat</Text>
              <TouchableOpacity onPress={() => setShowChat(false)}>
                <Icon name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <FlatList
              data={messages}
              renderItem={renderMessage}
              keyExtractor={(item, index) => item.id || index.toString()}
              style={styles.messagesList}
              inverted={false}
            />

            <View style={styles.chatInputContainer}>
              <TextInput
                style={styles.chatInput}
                value={messageText}
                onChangeText={setMessageText}
                placeholder="Type a message..."
                multiline
              />
              <TouchableOpacity
                style={styles.sendButton}
                onPress={handleSendMessage}
              >
                <Icon name="send" size={24} color="#2196F3" />
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  webview: {
    flex: 1,
  },
  chatButton: {
    position: 'absolute',
    bottom: 40,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(33, 150, 243, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    zIndex: 1000,
  },
  chatModalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  chatContainer: {
    height: '60%',
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chatTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  messagesList: {
    flex: 1,
  },
  messageContainer: {
    padding: 12,
    borderRadius: 12,
    marginVertical: 4,
    maxWidth: '80%',
  },
  myMessage: {
    backgroundColor: '#2196F3',
    alignSelf: 'flex-end',
  },
  otherMessage: {
    backgroundColor: '#e0e0e0',
    alignSelf: 'flex-start',
  },
  messageText: {
    fontSize: 16,
    color: '#333',
  },
  myMessageText: {
    color: '#fff',
  },
  messageTime: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  chatInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 16,
  },
  chatInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    maxHeight: 100,
  },
  sendButton: {
    padding: 8,
  },
});
