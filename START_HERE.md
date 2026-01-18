# 🚀 Healthcare Platform - Quick Start

## ⚡ Fastest Way to Get Started

### 1. Start Backend (Terminal 1)
```powershell
.\start-backend.ps1
```
Or manually:
```powershell
cd backend
.\venv\Scripts\Activate.ps1
python main.py
```

### 2. Start Mobile App (Terminal 2)
```powershell
.\start-mobile.ps1
```
Or manually:
```powershell
cd mobile
npm start
```

### 3. Open App
- Scan QR code with Expo Go app (iOS/Android)
- Or press `a` for Android / `i` for iOS simulator

## 📋 Prerequisites Checklist

Before starting, ensure you have:

- [ ] Python 3.8+ installed
- [ ] Node.js 14+ installed  
- [ ] MongoDB installed and running
- [ ] Tesseract OCR installed (for prescription processing)
- [ ] Expo Go app on your phone (optional, for testing)

## 🔧 First Time Setup

### Backend
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create `backend/.env` file:
```env
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=healthcare_platform
SECRET_KEY=your-secret-key-here
CLIENT_URL=http://localhost:3000
```

### Mobile
```powershell
cd mobile
npm install
```

## 🎯 What's Included

✅ **Backend (FastAPI)**
- RESTful API with authentication
- OCR for prescription images
- NLP for medicine extraction
- Health monitoring & alerts
- Reminder scheduling

✅ **Mobile App (React Native)**
- User authentication
- Prescription management
- Medicine reminders
- Health monitoring dashboard
- Pharmacy finder
- Doctor consultations

## 📚 Documentation

- **SETUP.md** - Detailed setup instructions
- **README.md** - Full project documentation
- **QUICKSTART.md** - Quick reference guide

## 🆘 Need Help?

1. Check **SETUP.md** for detailed troubleshooting
2. Verify MongoDB is running
3. Check backend logs for errors
4. Ensure all dependencies are installed

## 🎉 You're Ready!

Once both servers are running:
- Backend: http://localhost:8000/docs
- Mobile: Scan QR code with Expo Go

Start building! 🚀
