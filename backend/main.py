from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
from contextlib import asynccontextmanager
import socketio

from app.database import init_db
from app.routers import auth, prescriptions, medicines, reminders, health, pharmacy, consultations
from app.services.signaling_server import sio

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    yield
    # Shutdown
    pass

app = FastAPI(
    title="CureX - Healthcare Platform API",
    description="CureX - AI-Enabled Personal Healthcare & Medicine Intelligence Platform",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(prescriptions.router, prefix="/api/prescriptions", tags=["Prescriptions"])
app.include_router(medicines.router, prefix="/api/medicines", tags=["Medicines"])
app.include_router(reminders.router, prefix="/api/reminders", tags=["Reminders"])
app.include_router(health.router, prefix="/api/health", tags=["Health Monitoring"])
app.include_router(pharmacy.router, prefix="/api/pharmacy", tags=["Pharmacy"])
app.include_router(consultations.router, prefix="/api/consultations", tags=["Consultations"])

@app.get("/")
async def root():
    return {"message": "CureX - Healthcare Platform API", "status": "running", "app": "curex"}

@app.get("/api/health-check")
async def health_check():
    return {"status": "OK", "message": "API is running"}

# Mount SocketIO app - combines FastAPI app with SocketIO server
# SocketIO will handle WebSocket connections at /socket.io/
socketio_app = socketio.ASGIApp(sio, app)

if __name__ == "__main__":
    # Run the combined SocketIO + FastAPI app
    # Use import string format for reload to work properly
    uvicorn.run("main:socketio_app", host="0.0.0.0", port=8000, reload=True)
