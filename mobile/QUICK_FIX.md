# 🚀 QUICK FIX - Get It Working Now!

## ⚠️ IMPORTANT: If you're getting "path not found" errors, use EAS Build below!

## Problem: "The system cannot find the path specified"

**This error means your local Android SDK setup is incomplete.**
**EASIEST FIX: Use EAS Build (no local SDK needed!)**

## ⚠️ PowerShell Users: Use `.\` Prefix!

If using PowerShell, always use `.\` before script names:
- ✅ `.\build-android.ps1` 
- ❌ `build-android.ps1` (won't work!)

See `HOW_TO_RUN_SCRIPTS.md` for details.

## ✅ EASIEST SOLUTION: Use EAS Build (Cloud Build)

**No Android SDK setup needed!** This builds in the cloud.

```bash
cd mobile

# Install EAS CLI (one time)
npm install -g eas-cli

# Login to Expo (one time)
eas login

# Configure build (one time)
eas build:configure

# Build development client
eas build --profile development --platform android
```

**After build:**
1. Download APK from EAS build page
2. Install on your Android device
3. Run `npm start` in mobile folder
4. Open the development client app (NOT Expo Go) and scan QR code

**That's it! No local Android SDK needed.**

---

## Alternative: Fix Local Build

If you want to build locally:

1. **Check your setup:**
   ```powershell
   cd mobile
   .\check-setup.ps1
   ```

2. **If setup is OK, build:**
   ```powershell
   .\build-android.ps1
   ```

3. **If setup has issues, see `BUILD_GUIDE.md` for detailed fix instructions.**

---

## ⚡ TL;DR

**Just use EAS Build - it's the easiest!**
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --profile development --platform android
```

No Android SDK, no environment variables, no headaches! 🎉
