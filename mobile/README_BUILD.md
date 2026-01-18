# 🚀 How to Build and Run This App

## ⚠️ IMPORTANT: This App Requires a Development Build

**You CANNOT use Expo Go** because this app uses WebRTC which requires native code.

## ✅ Quick Start - EAS Build (Recommended)

**Easiest way - builds in the cloud, no local setup needed!**

```bash
cd mobile

# One-time setup
npm install -g eas-cli
eas login
eas build:configure

# Build development client
eas build --profile development --platform android
```

After build completes:
1. Download APK from EAS dashboard
2. Install on your device
3. Run `npm start` 
4. Open the dev client app (NOT Expo Go) and scan QR code

**See `QUICK_FIX.md` for step-by-step instructions.**

---

## 🔧 Local Build (Advanced)

If you want to build locally on your machine:

1. **Check setup:**
   ```powershell
   cd mobile
   .\check-setup.ps1
   ```

2. **Build:**
   ```powershell
   .\build-android.ps1
   ```

**See `BUILD_GUIDE.md` for complete local build instructions.**

---

## 📚 Documentation

- **`QUICK_FIX.md`** - Fastest way to get it working (EAS Build)
- **`BUILD_GUIDE.md`** - Complete build guide with all solutions
- **`FIX_EXPO_GO_ERROR.md`** - Fix WebRTC and Expo Go errors
- **`EXPO_DEVC_CLIENT_SETUP.md`** - Detailed dev client setup

---

## 🆘 Having Issues?

1. **Read `QUICK_FIX.md`** - EAS Build is the easiest solution
2. **Read `BUILD_GUIDE.md`** - Complete troubleshooting guide
3. **Run `check-setup.ps1`** - Verify your local setup

---

## ⚡ TL;DR

**Just use EAS Build:**
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --profile development --platform android
```

Done! 🎉
