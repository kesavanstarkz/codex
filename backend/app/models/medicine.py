from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from bson import ObjectId

class MedicineBase(BaseModel):
    name: str
    dosage: str
    frequency: str
    duration: str
    instructions: Optional[str] = None

class MedicineCreate(MedicineBase):
    prescriptionId: str

class MedicineResponse(MedicineBase):
    id: str
    prescriptionId: str
    userId: str
    createdAt: datetime
    
    class Config:
        from_attributes = True
        json_encoders = {ObjectId: str}
