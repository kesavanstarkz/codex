from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from bson import ObjectId

class ReminderBase(BaseModel):
    medicineName: str
    dosage: str
    scheduledTime: datetime
    frequency: str  # daily, twice-daily, etc.
    duration: str

class ReminderCreate(ReminderBase):
    medicineId: str
    prescriptionId: str

class ReminderResponse(ReminderBase):
    id: str
    userId: str
    medicineId: str
    prescriptionId: str
    isTaken: bool = False
    takenAt: Optional[datetime] = None
    missed: bool = False
    createdAt: datetime
    
    class Config:
        from_attributes = True
        json_encoders = {ObjectId: str}

class ReminderUpdate(BaseModel):
    isTaken: Optional[bool] = None
    takenAt: Optional[datetime] = None
