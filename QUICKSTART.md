# Quick Start Guide

## Prerequisites Checklist

- [ ] Python 3.8+ installed
- [ ] Node.js 14+ installed
- [ ] MongoDB installed and running
- [ ] Tesseract OCR installed
- [ ] Expo CLI installed (`npm install -g expo-cli`)

## Step-by-Step Setup

### 1. Backend Setup (5 minutes)

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
# Copy .env.example and update with your values
cp .env.example .env

# Start MongoDB (if local)
# Windows: Start MongoDB service
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# Run the server
python main.py
```

Backend will run on `http://localhost:8000`
API docs: `http://localhost:8000/docs`

### 2. Frontend Setup (3 minutes)

```bash
# Navigate to mobile directory
cd mobile

# Install dependencies
npm install

# Update API URL in src/config/api.js if needed
# Default: http://localhost:8000

# Start Expo
npm start
```

### 3. Test the Application

1. **Register a new account** in the mobile app
2. **Upload a prescription** (use any prescription image)
3. **View extracted medicines** - AI will parse the prescription
4. **Set reminders** for medicines
5. **Check health monitoring** - Submit test health data

## Common Issues

### Tesseract OCR Not Found
- **Windows**: Add Tesseract to PATH or set in code:
  ```python
  pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
  ```
- **macOS**: `brew install tesseract`
- **Linux**: `sudo apt-get install tesseract-ocr`

### MongoDB Connection Error
- Ensure MongoDB is running
- Check connection string in `.env` file
- Default: `mongodb://localhost:27017`

### Expo App Not Connecting
- Ensure backend is running
- Check API URL in `mobile/src/config/api.js`
- For physical device, use your computer's IP address instead of `localhost`

### Port Already in Use
- Backend: Change port in `main.py` or use `--port` flag
- Frontend: Expo will automatically use next available port

## Testing API Endpoints

Use the interactive API docs at `http://localhost:8000/docs` or test with curl:

```bash
# Register user
curl -X POST "http://localhost:8000/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "test123",
    "role": "patient"
  }'

# Login
curl -X POST "http://localhost:8000/api/auth/login" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=test@example.com&password=test123"
```

## Next Steps

1. **Configure Google Maps API** for pharmacy locations
2. **Set up push notifications** for reminders
3. **Integrate real smartwatch APIs** (Fitbit, Apple Health, etc.)
4. **Deploy backend** to cloud (Heroku, AWS, etc.)
5. **Build mobile app** for production

## Development Tips

- Use FastAPI's auto-reload: `uvicorn main:app --reload`
- Use Expo's hot reload for mobile development
- Check MongoDB with: `mongosh` or MongoDB Compass
- View API logs in terminal
- Use React Native Debugger for mobile debugging

## Need Help?

- Check the main README.md for detailed documentation
- Review API documentation at `/docs` endpoint
- Check console logs for errors
- Ensure all services are running

Happy coding! 🚀
