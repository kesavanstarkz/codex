from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, status
from typing import List
from bson import ObjectId
from datetime import datetime, timedelta
from app.models.prescription import PrescriptionCreate, PrescriptionResponse
from app.utils.auth import get_current_user
from app.database import get_database
from app.services.ocr_service import OCRService
from app.services.nlp_service import NLPService

router = APIRouter()

def calculate_prescription_dates(medicine: dict, start_date: datetime = None) -> dict:
    """
    Calculate medicine duration end date.
    
    If duration_days is provided, calculate end_date from start_date (default: today)
    Returns medicine dict with added from_date and to_date fields.
    """
    if start_date is None:
        start_date = datetime.utcnow().date()
    elif isinstance(start_date, datetime):
        start_date = start_date.date()
    
    result = medicine.copy()
    
    # If duration_days is provided, calculate the end date
    if medicine.get("duration_days"):
        duration = medicine.get("duration_days")
        result["from_date"] = start_date
        result["to_date"] = start_date + timedelta(days=duration - 1)
    
    return result

@router.post("/upload", response_model=PrescriptionResponse)
async def upload_prescription(
    file: UploadFile = File(...),
    current_user_id: str = Depends(get_current_user)
):
    db = get_database()
    
    # Validate file
    if not file:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No file provided"
        )
    
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type. Expected image, got {file.content_type}"
        )
    
    # Read image file
    try:
        image_bytes = await file.read()
        if not image_bytes:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File is empty"
            )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to read file: {str(e)}"
        )
    
    # Extract prescription data using OCR (returns JSON dict)
    ocr_data = {}
    extracted_text = ""
    try:
        ocr_data = OCRService.extract_text(image_bytes)
        print(f"OCR extracted data: {ocr_data}")
    except Exception as e:
        # Log error but don't fail—allow prescription with empty data
        print(f"OCR extraction warning: Failed to extract prescription data from image: {str(e)}")
        ocr_data = {"patient_name": "", "doctor_name": None, "date": None, "medicines": []}
    
    # Extract medicines from OCR JSON data
    medicines = ocr_data.get("medicines", [])
    
    # Calculate dates for medicines with duration_days
    now = datetime.utcnow()
    medicines_with_dates = [
        calculate_prescription_dates(med, now)
        for med in medicines
    ]
    
    # Parse prescription date if available
    prescription_date = None
    date_str = ocr_data.get("date")
    if date_str:
        try:
            prescription_date = datetime.strptime(date_str, "%Y-%m-%d")
        except (ValueError, TypeError):
            # If date parsing fails, try other formats or set to None
            prescription_date = None
    
    # Create prescription document (store medicines with calculated dates)
    db_prescription = {
        "userId": current_user_id,
        "imageUrl": f"prescriptions/{current_user_id}/{file.filename}",
        "patientName": ocr_data.get("patient_name", ""),
        "doctorName": ocr_data.get("doctor_name"),
        "date": prescription_date,
        "medicines": medicines_with_dates,  # Medicines with calculated dates
        "extractedText": str(ocr_data),  # Store the JSON as string for reference
        "createdAt": now,
        "updatedAt": now
    }
    
    try:
        result = await db.prescriptions.insert_one(db_prescription)
        
        # Build response with medicines with calculated dates
        response_data = {
            "id": str(result.inserted_id),
            "userId": current_user_id,
            "imageUrl": f"prescriptions/{current_user_id}/{file.filename}",
            "patientName": db_prescription.get("patientName"),
            "doctorName": db_prescription.get("doctorName"),
            "date": db_prescription.get("date"),
            "extractedText": db_prescription.get("extractedText"),
            "medicines": medicines_with_dates,
            "createdAt": now,
            "updatedAt": now
        }
        return PrescriptionResponse(**response_data)
    except Exception as e:
        print(f"Database insertion error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to save prescription: {str(e)}"
        )

@router.post("/", response_model=PrescriptionResponse)
async def create_prescription(
    prescription_data: PrescriptionCreate,
    current_user_id: str = Depends(get_current_user)
):
    db = get_database()
    
    now = datetime.utcnow()
    
    # Calculate dates for medicines with duration_days
    medicines = prescription_data.medicines or []
    medicines_with_dates = [
        calculate_prescription_dates(med.dict(), now)
        for med in medicines
    ]
    
    # Store as dict in DB
    db_doc = {
        **prescription_data.dict(exclude={"medicines"}),
        "medicines": medicines_with_dates,
        "userId": current_user_id,
        "createdAt": now,
        "updatedAt": now
    }
    
    result = await db.prescriptions.insert_one(db_doc)
    
    # Build response with proper types
    response_data = {
        "id": str(result.inserted_id),
        "userId": current_user_id,
        "medicines": medicines_with_dates,
        "createdAt": now,
        "updatedAt": now,
        **{k: v for k, v in prescription_data.dict().items() if k != "medicines"}
    }
    
    return PrescriptionResponse(**response_data)

@router.get("/", response_model=List[PrescriptionResponse])
async def get_prescriptions(current_user_id: str = Depends(get_current_user)):
    db = get_database()
    
    prescriptions = await db.prescriptions.find({"userId": current_user_id}).sort("createdAt", -1).to_list(length=100)
    
    result = []
    for pres in prescriptions:
        # Reconstruct medicines as MedicineDetail objects
        medicines = pres.get("medicines", [])
        
        response_data = {
            "id": str(pres.get("_id", "")),
            "userId": pres.get("userId"),
            "medicines": medicines,
            "createdAt": pres.get("createdAt"),
            "updatedAt": pres.get("updatedAt"),
            "imageUrl": pres.get("imageUrl"),
            "extractedText": pres.get("extractedText"),
            "doctorName": pres.get("doctorName"),
            "hospitalName": pres.get("hospitalName"),
            "date": pres.get("date"),
            "notes": pres.get("notes")
        }
        result.append(PrescriptionResponse(**response_data))
    
    return result

@router.get("/{prescription_id}", response_model=PrescriptionResponse)
async def get_prescription(
    prescription_id: str,
    current_user_id: str = Depends(get_current_user)
):
    db = get_database()
    
    prescription = await db.prescriptions.find_one({
        "_id": ObjectId(prescription_id),
        "userId": current_user_id
    })
    
    if not prescription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prescription not found"
        )
    
    # Reconstruct medicines as MedicineDetail objects
    medicines = prescription.get("medicines", [])
    
    response_data = {
        "id": str(prescription.get("_id", "")),
        "userId": prescription.get("userId"),
        "medicines": medicines,
        "createdAt": prescription.get("createdAt"),
        "updatedAt": prescription.get("updatedAt"),
        "imageUrl": prescription.get("imageUrl"),
        "extractedText": prescription.get("extractedText"),
        "doctorName": prescription.get("doctorName"),
        "hospitalName": prescription.get("hospitalName"),
        "date": prescription.get("date"),
        "notes": prescription.get("notes")
    }
    
    return PrescriptionResponse(**response_data)

@router.delete("/{prescription_id}")
async def delete_prescription(
    prescription_id: str,
    current_user_id: str = Depends(get_current_user)
):
    db = get_database()
    
    result = await db.prescriptions.delete_one({
        "_id": ObjectId(prescription_id),
        "userId": current_user_id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prescription not found"
        )
    
    return {"message": "Prescription deleted successfully"}
