from fastapi import APIRouter, HTTPException, Depends, status
from typing import List
from bson import ObjectId
from datetime import datetime
from app.models.consultation import ConsultationCreate, ConsultationResponse
from app.models.chat_message import ChatMessageResponse
from app.utils.auth import get_current_user
from app.database import get_database
from app.services.webrtc_service import WebRTCService

router = APIRouter()

@router.post("/", response_model=ConsultationResponse)
async def create_consultation(
    consultation_data: ConsultationCreate,
    current_user_id: str = Depends(get_current_user)
):
    db = get_database()
    
    # Verify doctor exists
    doctor = await db.users.find_one({
        "_id": ObjectId(consultation_data.doctorId),
        "role": "doctor"
    })
    if not doctor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Doctor not found"
        )
    
    consultation = consultation_data.dict()
    consultation["patientId"] = current_user_id
    consultation["status"] = "scheduled"
    consultation["createdAt"] = datetime.utcnow()
    consultation["updatedAt"] = datetime.utcnow()
    
    result = await db.consultations.insert_one(consultation)
    consultation["id"] = str(result.inserted_id)
    consultation.pop("_id", None)
    
    return ConsultationResponse(**consultation)

@router.get("/doctors")
async def get_doctors(current_user_id: str = Depends(get_current_user)):
    """Get list of available doctors"""
    db = get_database()
    
    doctors = await db.users.find({"role": "doctor"}).to_list(length=100)
    
    result = []
    for doctor in doctors:
        doctor_info = {
            "id": str(doctor["_id"]),
            "name": doctor.get("name", ""),
            "email": doctor.get("email", ""),
            "phone": doctor.get("phone", ""),
            "specialization": doctor.get("specialization", ""),
        }
        result.append(doctor_info)
    
    return result

@router.get("/", response_model=List[ConsultationResponse])
async def get_consultations(current_user_id: str = Depends(get_current_user)):
    db = get_database()
    
    consultations = await db.consultations.find({
        "$or": [
            {"patientId": current_user_id},
            {"doctorId": current_user_id}
        ]
    }).sort("date", -1).to_list(length=100)
    
    for cons in consultations:
        cons["id"] = str(cons["_id"])
        cons.pop("_id", None)
    
    return [ConsultationResponse(**cons) for cons in consultations]

@router.get("/{consultation_id}", response_model=ConsultationResponse)
async def get_consultation(
    consultation_id: str,
    current_user_id: str = Depends(get_current_user)
):
    db = get_database()
    
    consultation = await db.consultations.find_one({
        "_id": ObjectId(consultation_id),
        "$or": [
            {"patientId": current_user_id},
            {"doctorId": current_user_id}
        ]
    })
    
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Consultation not found"
        )
    
    consultation["id"] = str(consultation["_id"])
    consultation.pop("_id", None)
    
    return ConsultationResponse(**consultation)

@router.get("/{consultation_id}/ice-servers")
async def get_ice_servers(
    consultation_id: str,
    current_user_id: str = Depends(get_current_user)
):
    """Get ICE servers configuration for WebRTC"""
    db = get_database()
    
    # Verify user has access to this consultation
    consultation = await db.consultations.find_one({
        "_id": ObjectId(consultation_id),
        "$or": [
            {"patientId": current_user_id},
            {"doctorId": current_user_id}
        ]
    })
    
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Consultation not found"
        )
    
    return {
        "iceServers": WebRTCService.get_ice_servers(),
        "roomId": WebRTCService.generate_room_id(consultation_id)
    }

@router.get("/{consultation_id}/chat-messages", response_model=List[ChatMessageResponse])
async def get_chat_messages(
    consultation_id: str,
    current_user_id: str = Depends(get_current_user)
):
    """Get chat messages for a consultation"""
    db = get_database()
    
    # Verify user has access to this consultation
    consultation = await db.consultations.find_one({
        "_id": ObjectId(consultation_id),
        "$or": [
            {"patientId": current_user_id},
            {"doctorId": current_user_id}
        ]
    })
    
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Consultation not found"
        )
    
    # Get chat messages
    messages = await db.chat_messages.find({
        "consultationId": consultation_id
    }).sort("createdAt", 1).to_list(length=1000)
    
    result = []
    for msg in messages:
        msg["id"] = str(msg["_id"])
        msg.pop("_id", None)
        result.append(ChatMessageResponse(**msg))
    
    return result

@router.patch("/{consultation_id}/start", response_model=ConsultationResponse)
async def start_consultation(
    consultation_id: str,
    current_user_id: str = Depends(get_current_user)
):
    """Start a consultation (change status to 'in-progress')"""
    db = get_database()
    
    consultation = await db.consultations.find_one({
        "_id": ObjectId(consultation_id),
        "$or": [
            {"patientId": current_user_id},
            {"doctorId": current_user_id}
        ]
    })
    
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Consultation not found"
        )
    
    # Update status
    await db.consultations.update_one(
        {"_id": ObjectId(consultation_id)},
        {"$set": {"status": "in-progress", "updatedAt": datetime.utcnow()}}
    )
    
    consultation = await db.consultations.find_one({"_id": ObjectId(consultation_id)})
    consultation["id"] = str(consultation["_id"])
    consultation.pop("_id", None)
    
    return ConsultationResponse(**consultation)
