from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from bson import ObjectId

class HealthDataBase(BaseModel):
    heartRate: Optional[float] = None
    bloodPressure: Optional[dict] = None  # {systolic: float, diastolic: float}
    oxygenLevel: Optional[float] = None
    temperature: Optional[float] = None
    steps: Optional[int] = None
    calories: Optional[float] = None
    sleepHours: Optional[float] = None

class HealthDataCreate(HealthDataBase):
    timestamp: Optional[datetime] = None

class HealthDataResponse(HealthDataBase):
    id: str
    userId: str
    timestamp: datetime
    isAbnormal: bool = False
    alertSent: bool = False
    createdAt: datetime
    
    class Config:
        from_attributes = True
        json_encoders = {ObjectId: str}

class HealthAlert(BaseModel):
    userId: str
    type: str  # heart_rate, blood_pressure, oxygen, etc.
    severity: str  # critical, warning, info
    message: str
    timestamp: datetime
