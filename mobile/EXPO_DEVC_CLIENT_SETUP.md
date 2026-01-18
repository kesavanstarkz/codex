# Expo Dev Client Setup for WebRTC

## ⚠️ Important: Why You Need This

`react-native-webrtc` requires native code compilation and **does NOT work with Expo Go**. You need to create a **custom development build** using Expo Dev Client.

The warning you see is just a module resolution warning - the actual issue is that WebRTC won't work in the standard Expo Go app.

## 🚀 Quick Setup

### Step 1: Install Dependencies

```bash
cd mobile
npm install
```

This will install `expo-dev-client` that was just added.

### Step 2: Install EAS CLI (Expo Application Services)

```bash
npm install -g eas-cli
```

### Step 3: Configure EAS (if not already done)

```bash
eas login
eas build:configure
```

### Step 4: Build Development Client

**For Android:**
```bash
eas build --profile development --platform android
```

**For iOS (requires Apple Developer account):**
```bash
eas build --profile development --platform ios
```

**Or build locally:**
```bash
# Android
npx expo run:android

# iOS
npx expo run:ios
```

### Step 5: Install the Development Build

After the build completes:
- **Android**: Download and install the APK from the EAS build page
- **iOS**: Install via TestFlight or direct install

### Step 6: Start Development Server

```bash
npm start
```

Then open the development client app (not Expo Go) and scan the QR code.

## 🔧 Alternative: Local Development Build

If you prefer building locally without EAS:

### For Android:

```bash
npx expo prebuild
npx expo run:android
```

### For iOS:

```bash
npx expo prebuild
npx expo run:ios
```

This creates native folders and builds the app with WebRTC support.

## 📝 What Changed

1. ✅ Added `expo-dev-client` to `package.json`
2. ✅ Added `expo-dev-client` plugin to `app.json`
3. ✅ Configured for custom native modules (react-native-webrtc)

## ⚡ Quick Test Without Build

If you want to test everything except WebRTC first:

1. Comment out the WebRTC import in `VideoCallScreen.js`:
   ```javascript
   // import { RTCView } from 'react-native-webrtc';
   ```

2. Use a placeholder for the video view
3. Test chat functionality first
4. Then build the dev client and test WebRTC

## 🐛 Troubleshooting

### Build Fails

- Make sure you have Android Studio / Xcode installed
- Check that all dependencies are installed
- Clear cache: `npx expo start --clear`

### WebRTC Still Not Working

- Verify you're using the development client, not Expo Go
- Check camera/microphone permissions are granted
- Review backend logs for signaling issues

## 📚 More Information

- [Expo Dev Client Docs](https://docs.expo.dev/development/introduction/)
- [EAS Build Docs](https://docs.expo.dev/build/introduction/)
- [react-native-webrtc Docs](https://github.com/react-native-webrtc/react-native-webrtc)

---

**Note**: The module resolution warning is harmless - it's just Metro bundler falling back to file-based resolution. The real requirement is using a development build instead of Expo Go.
