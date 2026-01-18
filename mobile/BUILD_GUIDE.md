# Complete Build Guide - Fix All Issues

## 🚨 Current Problem

You're getting "The system cannot find the path specified" error because:
1. Android SDK environment variables aren't set properly
2. Or Android SDK components are missing

## ✅ Solution 1: Use EAS Build (EASIEST - Recommended)

**No Android SDK needed!** This builds in the cloud.

```bash
cd mobile

# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build development client
eas build --profile development --platform android
```

After build completes:
1. Download the APK from the EAS build page
2. Install it on your Android device
3. Run `npm start` in the mobile folder
4. Open the development client app (NOT Expo Go) and scan QR code

## ✅ Solution 2: Fix Local Build

### Step 1: Install/Verify Android Studio

1. Download Android Studio: https://developer.android.com/studio
2. Install it
3. Open Android Studio
4. Go to **Tools → SDK Manager**
5. Install these components:
   - ✅ Android SDK Platform-Tools
   - ✅ Android SDK Build-Tools (latest)
   - ✅ Android SDK Platform (API 33 or 34)
   - ✅ Android SDK Command-line Tools

### Step 2: Set Environment Variables Permanently

**Windows:**
1. Press `Win + X` → System → Advanced system settings
2. Click "Environment Variables"
3. Under "System variables", click "New":
   - Variable name: `ANDROID_HOME`
   - Variable value: `C:\Users\<YourUsername>\AppData\Local\Android\Sdk`
4. Click "New" again:
   - Variable name: `ANDROID_SDK_ROOT`
   - Variable value: Same as above
5. Edit "Path" variable, add these (if not present):
   - `%ANDROID_HOME%\platform-tools`
   - `%ANDROID_HOME%\tools`
   - `%ANDROID_HOME%\tools\bin`
6. Click OK on all dialogs
7. **Restart your terminal/command prompt**

### Step 3: Build the App

**Option A: Use PowerShell script (Recommended)**
```powershell
cd mobile
.\build-android.ps1
```

**Option B: Use batch file**
```cmd
cd mobile
build-android.bat
```

**Option C: Manual build**
```bash
cd mobile

# Set environment (in same terminal)
set ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk
set ANDROID_SDK_ROOT=%ANDROID_HOME%
set PATH=%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\tools\bin;%PATH%

# Build
npx expo run:android
```

## 🔍 Verify Setup

Check if everything is set up correctly:

```powershell
# Check Android SDK
Test-Path "$env:LOCALAPPDATA\Android\Sdk"

# Check environment variables
$env:ANDROID_HOME
$env:ANDROID_SDK_ROOT

# Check Java
java -version

# Check if adb is accessible
adb version
```

## 🐛 Troubleshooting

### Error: "The system cannot find the path specified"

**Fix:**
1. Make sure Android Studio is installed
2. Set ANDROID_HOME permanently (see Step 2 above)
3. Restart terminal after setting environment variables
4. Or use EAS Build (Solution 1) - no local SDK needed

### Error: "Command 'gradlew' not found"

**Fix:**
```bash
cd mobile
npx expo prebuild --platform android
```

### Error: "SDK location not found"

**Fix:**
1. Open Android Studio
2. Go to File → Settings → Appearance & Behavior → System Settings → Android SDK
3. Note the "Android SDK Location"
4. Set ANDROID_HOME to that location

### Still not working?

**Use EAS Build** - it's the easiest solution and doesn't require local Android SDK setup!

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --profile development --platform android
```

## 📝 Quick Reference

**EAS Build (Easiest):**
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --profile development --platform android
```

**Local Build:**
```powershell
cd mobile
.\build-android.ps1
```

**Start Dev Server:**
```bash
cd mobile
npm start
```

Then use the development client app (NOT Expo Go) to scan the QR code.
