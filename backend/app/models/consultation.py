from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from bson import ObjectId

class ConsultationBase(BaseModel):
    doctorId: str
    patientId: str
    date: datetime
    duration: Optional[int] = None  # minutes
    notes: Optional[str] = None
    status: str = "scheduled"  # scheduled, in-progress, completed, cancelled

class ConsultationCreate(BaseModel):
    doctorId: str
    date: datetime
    notes: Optional[str] = None

class ConsultationResponse(ConsultationBase):
    id: str
    createdAt: datetime
    updatedAt: datetime
    
    class Config:
        from_attributes = True
        json_encoders = {ObjectId: str}
