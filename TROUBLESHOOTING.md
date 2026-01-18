# Troubleshooting Guide

## Registration Failed - Common Issues

### 1. Backend Not Running
**Symptom**: "Cannot connect to server" or "Network Error"

**Solution**:
- Make sure backend is running
- Check terminal for backend server logs
- Verify backend is on port 8000
- Start backend: `.\start-backend.ps1`

### 2. Wrong API URL (Physical Device)
**Symptom**: Works on emulator but not on physical device

**Solution**:
- Find your computer's IP address:
  - Windows: `ipconfig` (look for IPv4 Address)
  - Mac/Linux: `ifconfig` or `ip addr`
- Update `mobile/src/config/api.js`:
  ```javascript
  const API_BASE_URL = 'http://YOUR_IP_ADDRESS:8000';
  // Example: 'http://192.168.1.100:8000'
  ```
- Make sure phone and computer are on same WiFi network

### 3. MongoDB Not Running
**Symptom**: Backend crashes or returns 500 error

**Solution**:
- Start MongoDB service
- Check MongoDB connection in backend/.env
- Verify MongoDB is accessible

### 4. Email Already Registered
**Symptom**: "Email already registered" error

**Solution**:
- Use a different email address
- Or delete existing user from database

### 5. CORS Issues
**Symptom**: Network error or CORS error in console

**Solution**:
- Backend CORS is already configured to allow all origins
- Check backend is running and accessible

## Quick Debug Steps

1. **Check Backend Status**:
   ```powershell
   # Open browser: http://localhost:8000/docs
   # Should see API documentation
   ```

2. **Check Backend Logs**:
   - Look at backend terminal for error messages
   - Check for MongoDB connection errors
   - Check for validation errors

3. **Check Mobile Logs**:
   - Open React Native debugger
   - Check console for network errors
   - Look for detailed error messages

4. **Test API Directly**:
   ```powershell
   # Test registration endpoint
   curl -X POST "http://localhost:8000/api/auth/register" `
     -H "Content-Type: application/json" `
     -d '{"name":"Test User","email":"test@example.com","password":"test123"}'
   ```

## Network Configuration

### For Emulator/Simulator:
- Use `http://localhost:8000` or `http://10.0.2.2:8000` (Android emulator)

### For Physical Device:
- Use your computer's IP address: `http://192.168.x.x:8000`
- Ensure phone and computer are on same network
- Check firewall allows port 8000

## Still Having Issues?

1. Check backend terminal for errors
2. Check mobile app console logs
3. Verify MongoDB is running
4. Test API endpoint directly with curl/Postman
5. Check network connectivity between device and computer
