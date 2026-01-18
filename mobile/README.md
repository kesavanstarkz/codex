# CureX Mobile App

Healthcare Platform Mobile Application built with React Native and Expo.

## 🎉 What's New

**Video calls now use JitsiMeet!**
- ✅ Works with Expo Go (no custom build needed!)
- ✅ High-quality video/audio calls
- ✅ Built-in features (chat, screen sharing, etc.)
- ✅ Simple setup - just `npm install` and `npm start`

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo Go app on your phone

### Installation

1. **Install dependencies:**
   ```bash
   cd mobile
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```

3. **Open in Expo Go:**
   - Scan the QR code with Expo Go app (iOS/Android)
   - Or press `i` for iOS simulator / `a` for Android emulator

## 📱 Features

- 🔐 User Authentication (Login/Register)
- 👤 User Profile Management
- 📋 Health Records & Prescriptions
- 💊 Medicine Reminders
- 📍 Pharmacy Locator
- 🏥 Consultations
- 📹 **Video Calls (JitsiMeet)**
- 💬 Real-time Chat
- 📊 Health Analytics

## 🎥 Video Calls

Video calls are powered by **JitsiMeet**:
- Works seamlessly with Expo Go
- No native code compilation required
- Uses Jitsi Meet public servers (meet.jit.si)
- High-quality video and audio
- Built-in features: chat, screen sharing, recording, etc.

### Using Your Own Jitsi Server

To use your own Jitsi Meet server:

1. Edit `src/screens/VideoCallScreen.js`
2. Update the `baseURL` in `getJitsiMeetURL()` function:
   ```javascript
   const baseURL = 'https://your-jitsi-server.com';
   ```

## 📁 Project Structure

```
mobile/
├── src/
│   ├── config/          # API configuration
│   ├── context/         # React Context (Auth)
│   ├── screens/         # Screen components
│   │   └── VideoCallScreen.js  # JitsiMeet video calls
│   └── services/        # Services (API, Socket)
├── App.js               # Main app component
├── app.json             # Expo configuration
└── package.json         # Dependencies
```

## 🔧 Configuration

### API Configuration
Edit `src/config/api.js` to set your backend API URL.

### JitsiMeet Configuration
Edit `src/screens/VideoCallScreen.js` to customize JitsiMeet settings.

## 📦 Dependencies

Key dependencies:
- `expo` - Expo SDK
- `react-native-webview` - For JitsiMeet integration
- `socket.io-client` - Real-time communication
- `@react-navigation/native` - Navigation
- `react-native-paper` - UI components
- `axios` - HTTP client

## 🐛 Troubleshooting

### Video calls not working?
- Make sure you have camera/microphone permissions
- Check internet connection
- Verify Jitsi Meet server is accessible

### App won't start?
- Clear cache: `npx expo start --clear`
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`

## 📚 Documentation

- `SETUP_COMPLETE.md` - Setup information
- Backend API documentation in `../backend/`

## 🆘 Support

For issues or questions, check:
1. Expo documentation: https://docs.expo.dev
2. Jitsi Meet documentation: https://jitsi.github.io/handbook/docs/dev-guide/dev-guide-web-sdk

---

**Built with ❤️ using React Native and Expo**
