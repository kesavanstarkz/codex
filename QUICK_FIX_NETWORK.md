# 🔧 Network Error - Quick Fix

## ✅ Fixed!

I've updated your API configuration to use your computer's IP address: **192.168.1.4**

### What Changed:
- Updated `mobile/src/config/api.js` to use `http://192.168.1.4:8000`
- This allows your Android device to connect to the backend

### Next Steps:

1. **Make sure backend is running**:
   ```powershell
   .\start-backend.ps1
   ```
   Or check if it's already running on port 8000

2. **Restart the mobile app**:
   - Stop Expo (Ctrl+C)
   - Clear cache and restart:
   ```powershell
   cd mobile
   npx expo start --clear
   ```

3. **Verify backend is accessible**:
   - Open browser on your computer: http://192.168.1.4:8000/docs
   - You should see the API documentation

4. **Try registration again**:
   - The app should now connect successfully!

### Important Notes:

- **Same WiFi Network**: Your phone and computer must be on the same WiFi network
- **Firewall**: Make sure Windows Firewall allows connections on port 8000
- **Backend Running**: Backend must be running for the app to work

### If Still Not Working:

1. **Check backend is running**:
   - Look for "Server running on port 8000" in backend terminal
   - Test: http://localhost:8000/docs in browser

2. **Check firewall**:
   - Windows may block port 8000
   - Allow it through firewall if needed

3. **Verify IP address**:
   - Run `ipconfig` again to confirm IP hasn't changed
   - Update `mobile/src/config/api.js` if IP changed

4. **Test connection**:
   - Try accessing http://192.168.1.4:8000/docs from your phone's browser
   - If this works, the app should work too

The network error should be fixed now! 🎉
