# Complete Setup Guide

## Prerequisites

### Required Software
1. **Python 3.8+** - [Download](https://www.python.org/downloads/)
2. **Node.js 14+** - [Download](https://nodejs.org/)
3. **MongoDB** - [Download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free cloud)
4. **Tesseract OCR** (for prescription image processing)
   - Windows: [Download installer](https://github.com/UB-Mannheim/tesseract/wiki)
   - macOS: `brew install tesseract`
   - Linux: `sudo apt-get install tesseract-ocr`

### Optional
- **Expo Go App** on your phone (iOS/Android) for testing
- **MongoDB Compass** - GUI for MongoDB

## Step 1: Backend Setup

### 1.1 Install Python Dependencies

```powershell
# Navigate to backend directory
cd backend

# Create virtual environment (if not already created)
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt
```

### 1.2 Configure Environment

Create a `.env` file in the `backend` directory:

```env
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=healthcare_platform
SECRET_KEY=your-secret-key-change-in-production-please-use-a-strong-random-key
CLIENT_URL=http://localhost:3000
GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

**Note**: 
- If using MongoDB Atlas (cloud), update `MONGODB_URL` with your connection string
- Generate a strong `SECRET_KEY` for production (you can use: `python -c "import secrets; print(secrets.token_urlsafe(32))"`)

### 1.3 Start MongoDB

**Option A: Local MongoDB**
```powershell
# Start MongoDB service (Windows)
net start MongoDB

# Or if installed as service, it should start automatically
```

**Option B: MongoDB Atlas (Cloud)**
- Sign up at https://www.mongodb.com/cloud/atlas
- Create a free cluster
- Get connection string and update `.env` file

### 1.4 Start Backend Server

```powershell
# Make sure virtual environment is activated
cd backend
.\venv\Scripts\Activate.ps1

# Start server
python main.py
```

Or use the startup script:
```powershell
.\start-backend.ps1
```

Backend will run on: **http://localhost:8000**
API Documentation: **http://localhost:8000/docs**

## Step 2: Mobile App Setup

### 2.1 Install Node Dependencies

```powershell
# Navigate to mobile directory
cd mobile

# Install dependencies
npm install
```

### 2.2 Configure API URL

Edit `mobile/src/config/api.js` and update the API URL if your backend is running on a different address:

```javascript
const API_BASE_URL = 'http://localhost:8000'; // Change if needed
```

**For physical device testing**: Use your computer's IP address instead of `localhost`
- Find your IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
- Example: `const API_BASE_URL = 'http://192.168.1.100:8000';`

### 2.3 Start Mobile App

```powershell
cd mobile
npm start
```

Or use the startup script:
```powershell
.\start-mobile.ps1
```

### 2.4 Run on Device/Emulator

1. **Expo Go App** (Recommended for testing):
   - Install "Expo Go" from App Store (iOS) or Play Store (Android)
   - Scan the QR code shown in terminal
   - App will load on your device

2. **Android Emulator**:
   - Press `a` in the Expo terminal
   - Make sure Android Studio/Emulator is installed

3. **iOS Simulator** (Mac only):
   - Press `i` in the Expo terminal
   - Requires Xcode

## Step 3: Verify Installation

### Test Backend
1. Open browser: http://localhost:8000/docs
2. You should see FastAPI interactive documentation
3. Try the `/api/health-check` endpoint

### Test Mobile App
1. App should load on your device/emulator
2. Register a new account
3. Try uploading a prescription image

## Troubleshooting

### Backend Issues

**MongoDB Connection Error**
```
Solution: 
- Ensure MongoDB is running
- Check connection string in .env
- For Atlas: Whitelist your IP address
```

**Tesseract Not Found**
```
Solution:
- Install Tesseract OCR
- Windows: Add to PATH or update path in ocr_service.py
- The code will auto-detect common installation paths
```

**Port Already in Use**
```
Solution:
- Change port in main.py: uvicorn.run(..., port=8001)
- Or kill process using port 8000
```

### Mobile App Issues

**Expo SDK Version Mismatch**
```
Solution: Already fixed! Using SDK 54
```

**Cannot Connect to Backend**
```
Solution:
- Check backend is running
- Verify API URL in src/config/api.js
- For physical device: Use computer's IP, not localhost
- Check firewall settings
```

**Module Not Found Errors**
```
Solution:
- Delete node_modules and package-lock.json
- Run: npm install
```

## Quick Start Commands

### Start Everything (Two Terminals)

**Terminal 1 - Backend:**
```powershell
cd backend
.\venv\Scripts\Activate.ps1
python main.py
```

**Terminal 2 - Mobile:**
```powershell
cd mobile
npm start
```

## Production Deployment

### Backend
- Deploy to: Heroku, AWS, DigitalOcean, etc.
- Update CORS settings in `main.py`
- Use environment variables for secrets
- Set up MongoDB Atlas (cloud database)

### Mobile App
- Build with: `expo build:android` or `expo build:ios`
- Or use EAS Build: `eas build --platform android`
- Submit to App Store / Play Store

## Next Steps

1. ✅ Backend running on port 8000
2. ✅ Mobile app connected
3. ✅ Test user registration
4. ✅ Upload prescription image
5. ✅ Set medicine reminders
6. ✅ Monitor health data

## Support

- Check `README.md` for feature documentation
- Check `QUICKSTART.md` for quick reference
- Review API docs at `/docs` endpoint

Happy coding! 🚀
