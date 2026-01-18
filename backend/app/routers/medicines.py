from fastapi import APIRouter, HTTPException, Depends, status
from typing import List
from bson import ObjectId
from datetime import datetime
from app.models.medicine import MedicineCreate, MedicineResponse
from app.utils.auth import get_current_user
from app.database import get_database

router = APIRouter()

@router.post("/", response_model=MedicineResponse)
async def create_medicine(
    medicine_data: MedicineCreate,
    current_user_id: str = Depends(get_current_user)
):
    db = get_database()
    
    # Verify prescription exists
    prescription = await db.prescriptions.find_one({
        "_id": ObjectId(medicine_data.prescriptionId)
    })
    if not prescription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prescription not found"
        )
    
    medicine = medicine_data.dict()
    medicine["userId"] = current_user_id
    medicine["createdAt"] = datetime.utcnow()
    
    result = await db.medicines.insert_one(medicine)
    medicine["id"] = str(result.inserted_id)
    medicine.pop("_id", None)
    
    return MedicineResponse(**medicine)

@router.get("/", response_model=List[MedicineResponse])
async def get_medicines(current_user_id: str = Depends(get_current_user)):
    db = get_database()
    
    medicines = await db.medicines.find({"userId": current_user_id}).sort("createdAt", -1).to_list(length=100)
    
    for med in medicines:
        med["id"] = str(med["_id"])
        med.pop("_id", None)
    
    return [MedicineResponse(**med) for med in medicines]

@router.get("/prescription/{prescription_id}", response_model=List[MedicineResponse])
async def get_medicines_by_prescription(
    prescription_id: str,
    current_user_id: str = Depends(get_current_user)
):
    db = get_database()
    
    medicines = await db.medicines.find({
        "prescriptionId": prescription_id,
        "userId": current_user_id
    }).sort("createdAt", -1).to_list(length=100)
    
    for med in medicines:
        med["id"] = str(med["_id"])
        med.pop("_id", None)
    
    return [MedicineResponse(**med) for med in medicines]
