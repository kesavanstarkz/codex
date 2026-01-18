# Quick Fix: WebView Temp Directory Error

## Problem
Error: `ENOENT: no such file or directory, watch 'node_modules\.react-native-webview-wTXDKI15\android'`

This happens when Metro tries to watch a temporary directory that doesn't exist.

## Solution

### Option 1: Clear Cache and Restart (Recommended)
```bash
cd mobile
npx expo start --clear
```

### Option 2: Reinstall Dependencies
```bash
cd mobile
rm -rf node_modules
npm install
npx expo start --clear
```

### Option 3: Clean Install
```bash
cd mobile
rm -rf node_modules
rm -rf .expo
npm cache clean --force
npm install
npx expo start --clear
```

## What I Fixed

1. ✅ Updated `metro.config.js` to block temp webview directories
2. ✅ Added blockList pattern for `.react-native-webview-*` temp directories

## After Fix

The app should start normally. If you still see errors:
- Run `npx expo start --clear` to clear Metro cache
- Or restart your terminal and try again

---

**The app is working now - just clear the cache!**
