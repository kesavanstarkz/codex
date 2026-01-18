# Installation Guide

## ✅ Quick Installation

### 1. Install Dependencies
```bash
cd mobile
npm install
```

### 2. Start the App
```bash
npm start
```

### 3. Open in Expo Go
- Install Expo Go app on your phone
- Scan the QR code shown in terminal
- **That's it!** No custom build needed!

## 🎉 What Changed

**WebRTC has been replaced with JitsiMeet!**

### Benefits:
- ✅ Works with Expo Go (no custom build)
- ✅ No Android SDK setup needed
- ✅ No native code compilation
- ✅ Simpler installation
- ✅ Better video call features

## 📦 What Was Removed

- `react-native-webrtc` - No longer needed
- `expo-dev-client` - No longer needed
- All build scripts - No longer needed
- Android SDK setup - No longer needed

## ✨ What Was Added

- `react-native-webview` - For JitsiMeet integration
- JitsiMeet video calls via WebView

## 🔧 Configuration

### API Configuration
Edit `src/config/api.js` to set your backend URL.

### JitsiMeet Server
By default, uses Jitsi Meet public server (`meet.jit.si`).

To use your own server, edit `src/screens/VideoCallScreen.js`:
```javascript
const baseURL = 'https://your-jitsi-server.com';
```

## 🐛 Troubleshooting

### App won't start?
```bash
# Clear cache and restart
npx expo start --clear
```

### Dependencies issues?
```bash
# Remove node_modules and reinstall
rm -rf node_modules
npm install
```

### Video calls not working?
- Check camera/microphone permissions
- Verify internet connection
- Ensure Jitsi Meet server is accessible

## 📚 Next Steps

1. Read `SETUP_COMPLETE.md` for more details
2. Read `README.md` for app documentation
3. Start building your features!

---

**You're all set! Happy coding!** 🚀
