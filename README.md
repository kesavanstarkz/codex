# AI-Enabled Personal Healthcare & Medicine Intelligence Platform

A comprehensive healthcare platform that integrates doctor consultation, digital prescription management, medicine reminders, pharmacy services, and smartwatch-based health monitoring using AI technologies.

## Features

### 🏥 Core Features
- **Doctor Consultation**: Online consultation booking and management
- **Digital Prescription Management**: Upload and manage prescriptions digitally
- **AI-Powered OCR**: Automatic text extraction from prescription images
- **NLP Medicine Extraction**: Intelligent parsing of medicine names, dosage, frequency, and duration
- **Medicine Reminders**: Automated scheduling and tracking of medicine intake
- **Pharmacy Integration**: Find nearby pharmacies and redirect to online platforms (MedPlus, PharmEasy, 1mg)
- **Health Monitoring**: Real-time health data collection from smartwatches
- **AI Health Analysis**: Pattern detection and alerts for abnormal health conditions
- **Multi-user Support**: Patients, doctors, and guardians

### 🤖 AI Technologies
- **Optical Character Recognition (OCR)**: Tesseract.js for prescription text extraction
- **Natural Language Processing (NLP)**: Custom regex-based parser for medicine details
- **Health Pattern Analysis**: Machine learning-based anomaly detection
- **Smart Reminder Scheduling**: Intelligent scheduling based on frequency patterns

## Tech Stack

### Backend
- **FastAPI**: Python web framework
- **MongoDB**: NoSQL database with Motor (async driver)
- **Pytesseract**: OCR for prescription image processing
- **APScheduler**: Background task scheduling for reminders
- **JWT**: Authentication and authorization

### Frontend
- **React Native**: Cross-platform mobile framework
- **Expo**: Development platform
- **React Navigation**: Navigation library
- **React Native Maps**: Map integration for pharmacy locations
- **React Native Paper**: Material Design components

## Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── models/          # Pydantic models
│   │   ├── routers/         # API routes
│   │   ├── services/        # Business logic (OCR, NLP, Health Analysis)
│   │   ├── utils/           # Utilities (auth, etc.)
│   │   └── database.py      # MongoDB connection
│   ├── main.py              # FastAPI application entry
│   └── requirements.txt     # Python dependencies
│
├── mobile/
│   ├── src/
│   │   ├── screens/         # React Native screens
│   │   ├── context/         # React context (Auth)
│   │   └── config/          # API configuration
│   ├── App.js               # Main app component
│   └── package.json         # Node dependencies
│
└── README.md
```

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 14+
- MongoDB (local or cloud instance)
- Tesseract OCR installed on your system
- Expo CLI (`npm install -g expo-cli`)

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Install Tesseract OCR**
   - **Windows**: Download from [GitHub](https://github.com/UB-Mannheim/tesseract/wiki)
   - **macOS**: `brew install tesseract`
   - **Linux**: `sudo apt-get install tesseract-ocr`

5. **Configure environment variables**
   Create a `.env` file in the backend directory:
   ```env
   MONGODB_URL=mongodb://localhost:27017
   DATABASE_NAME=healthcare_platform
   SECRET_KEY=your-secret-key-change-in-production
   CLIENT_URL=http://localhost:3000
   GOOGLE_MAPS_API_KEY=your-google-maps-api-key
   ```

6. **Start MongoDB** (if running locally)
   ```bash
   mongod
   ```

7. **Run the FastAPI server**
   ```bash
   python main.py
   ```
   Or with uvicorn:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

   The API will be available at `http://localhost:8000`
   API documentation: `http://localhost:8000/docs`

### Frontend Setup

1. **Navigate to mobile directory**
   ```bash
   cd mobile
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Update API URL** (if needed)
   Edit `mobile/src/config/api.js` and update `API_BASE_URL` to match your backend URL.

4. **Start Expo development server**
   ```bash
   npm start
   ```

5. **Run on device/emulator**
   - Scan QR code with Expo Go app (iOS/Android)
   - Or press `i` for iOS simulator / `a` for Android emulator

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Prescriptions
- `POST /api/prescriptions/upload` - Upload prescription image (OCR)
- `POST /api/prescriptions/` - Create prescription manually
- `GET /api/prescriptions/` - Get all prescriptions
- `GET /api/prescriptions/{id}` - Get prescription details
- `DELETE /api/prescriptions/{id}` - Delete prescription

### Medicines
- `POST /api/medicines/` - Create medicine
- `GET /api/medicines/` - Get all medicines
- `GET /api/medicines/prescription/{id}` - Get medicines by prescription

### Reminders
- `POST /api/reminders/` - Create reminder
- `GET /api/reminders/` - Get all reminders
- `PATCH /api/reminders/{id}` - Update reminder (mark as taken)
- `GET /api/reminders/stats` - Get reminder statistics

### Health Monitoring
- `POST /api/health/` - Submit health data
- `GET /api/health/` - Get health data (last N days)
- `GET /api/health/latest` - Get latest health data
- `GET /api/health/alerts` - Get health alerts

### Pharmacy
- `GET /api/pharmacy/online` - Get online pharmacy list
- `GET /api/pharmacy/online/{name}/search` - Get search URL for medicine
- `GET /api/pharmacy/nearby` - Get nearby pharmacies

### Consultations
- `POST /api/consultations/` - Book consultation
- `GET /api/consultations/` - Get all consultations
- `GET /api/consultations/{id}` - Get consultation details

## Usage Examples

### Upload Prescription
1. Open the app and navigate to Prescriptions
2. Tap the "+" button
3. Take a photo or select from gallery
4. The AI will automatically extract medicine details
5. Review and save

### Set Medicine Reminder
1. View prescription details
2. Tap "Set Reminder" on any medicine
3. Reminders will be scheduled based on frequency
4. Receive notifications at scheduled times

### Monitor Health
1. Connect smartwatch (simulated in demo)
2. Health data is automatically analyzed
3. Receive alerts for abnormal patterns
4. View trends and statistics

## Future Enhancements

- [ ] Real smartwatch integration (Fitbit, Apple Watch, etc.)
- [ ] Push notifications for reminders and alerts
- [ ] Video consultation support
- [ ] Prescription refill reminders
- [ ] Medicine interaction warnings
- [ ] Advanced ML models for health prediction
- [ ] Multi-language support
- [ ] Offline mode support

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License

## Support

For issues and questions, please open an issue on GitHub.

---

**Note**: This is a comprehensive healthcare platform. Ensure compliance with healthcare regulations (HIPAA, GDPR, etc.) before deploying to production.
