# Fix Expo Go Errors

## 🚨 Main Issue: WebRTC Native Module Error

**Problem**: You're seeing "WebRTC native module not found" because `react-native-webrtc` requires native code compilation and **does NOT work with Expo Go**.

## ✅ Solution Options

### Option 1: Use Expo Dev Client (Recommended)

You need to build a custom development client instead of using Expo Go:

1. **Install dependencies** (if not done):
   ```bash
   cd mobile
   npm install
   ```

2. **Setup Android SDK environment** (Windows only, if you get "path not found" error):
   ```bash
   # Run the setup script first
   cd mobile
   setup-android-env.bat
   
   # Or manually set in PowerShell:
   $env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
   $env:ANDROID_SDK_ROOT = "$env:ANDROID_HOME"
   ```

3. **Build development client locally**:
   ```powershell
   # For Android - PowerShell (use .\ prefix):
   cd mobile
   .\build-android.ps1
   
   # OR use batch file (no prefix needed):
   build-android.bat
   
   # OR manually:
   npx expo run:android
   
   # For iOS (Mac only)
   npx expo run:ios
   ```
   
   **Note:** In PowerShell, always use `.\` prefix: `.\build-android.ps1`
   See `HOW_TO_RUN_SCRIPTS.md` for details.

4. **Or use EAS Build** (cloud build - no Android SDK needed):
   ```bash
   npm install -g eas-cli
   eas login
   eas build:configure
   eas build --profile development --platform android
   ```

5. **Start the dev server**:
   ```bash
   npm start
   ```

6. **Open the development client app** (NOT Expo Go) and scan the QR code.

### ⚠️ Common Error: "The system cannot find the path specified"

If you see this error when running `npx expo run:android`:

**Problem**: Android SDK environment variables are not set.

**Solution**:
1. **PowerShell:** Run `.\build-android.ps1` (note the `.\` prefix!)
2. **Command Prompt:** Run `build-android.bat`
3. Or set environment variables permanently:
   - Open System Properties → Environment Variables
   - Add `ANDROID_HOME` = `C:\Users\<YourUsername>\AppData\Local\Android\Sdk`
   - Add `ANDROID_SDK_ROOT` = same value
   - Add to PATH: `%ANDROID_HOME%\platform-tools` and `%ANDROID_HOME%\tools\bin`

See `EXPO_DEVC_CLIENT_SETUP.md` for detailed instructions.

### Option 2: Temporarily Disable WebRTC (Quick Test)

If you want to test other features without WebRTC:

1. Comment out WebRTC imports in `src/screens/VideoCallScreen.js`:
   ```javascript
   // import { RTCView } from 'react-native-webrtc';
   ```

2. Add a placeholder for video view
3. Test other features first
4. Then build dev client for WebRTC

## ⚠️ About the event-target-shim Warning

The warning you see:
```
WARN  Attempted to import the module "event-target-shim/index" which is not listed in the "exports"...
```

**This warning is HARMLESS**. Metro bundler will automatically fall back to file-based resolution and everything will work. The warning doesn't break your app.

I've updated `metro.config.js` to handle this better, but the warning may still appear - it's safe to ignore.

## 🔧 What I Fixed

1. ✅ Updated `metro.config.js` to better handle module resolution
2. ✅ Added `./index` export to `event-target-shim/package.json` (will be lost after npm install, but warning is harmless anyway)
3. ✅ Created `setup-android-env.bat` and `setup-android-env.ps1` to set Android SDK paths
4. ✅ Created `build-android.bat` script that sets up environment and builds

## 📝 Next Steps

1. **Stop using Expo Go** - it cannot run WebRTC
2. **Build a development client** using one of the methods above
3. **Use the development client app** instead of Expo Go

The `event-target-shim` warning will not break your app - focus on building the dev client for WebRTC support.

## 🆘 Still Having Issues?

**See `BUILD_GUIDE.md` for a complete step-by-step guide with all solutions!**

**Quick Fix - Use EAS Build (Easiest, No SDK Setup):**
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --profile development --platform android
```
