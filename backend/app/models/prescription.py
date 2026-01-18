from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from bson import ObjectId

class MedicineDetail(BaseModel):
    name: str
    dosage: Optional[str] = ""
    from_day: Optional[int] = None
    to_day: Optional[int] = None
    duration_days: Optional[int] = None  # Total number of days to take medicine
    instructions: Optional[str] = None
    frequency: Optional[str] = None  # e.g., "1-0-1 x 5days" from image

class PrescriptionBase(BaseModel):
    patientName: Optional[str] = None
    doctorName: Optional[str] = None
    hospitalName: Optional[str] = None
    date: Optional[datetime] = None
    notes: Optional[str] = None

class PrescriptionCreate(PrescriptionBase):
    imageUrl: Optional[str] = None
    medicines: Optional[List[MedicineDetail]] = []

class PrescriptionResponse(PrescriptionBase):
    id: str
    userId: str
    imageUrl: Optional[str] = None
    patientName: Optional[str] = None
    medicines: Optional[List[MedicineDetail]] = []
    
    class Config:
        json_encoders = {ObjectId: str}
