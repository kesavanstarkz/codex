from fastapi import APIRouter, HTTPException, Depends, status
from typing import List
from bson import ObjectId
from datetime import datetime, timedelta
from app.models.health import HealthDataCreate, HealthDataResponse
from app.utils.auth import get_current_user
from app.database import get_database
from app.services.health_analyzer import HealthAnalyzer

router = APIRouter()

@router.post("/", response_model=HealthDataResponse)
async def create_health_data(
    health_data: HealthDataCreate,
    current_user_id: str = Depends(get_current_user)
):
    db = get_database()
    
    health_dict = health_data.dict()
    health_dict["userId"] = current_user_id
    health_dict["timestamp"] = health_dict.get("timestamp") or datetime.utcnow()
    health_dict["createdAt"] = datetime.utcnow()
    
    # Analyze health data
    analysis = HealthAnalyzer.analyze_health_data(health_dict)
    health_dict["isAbnormal"] = analysis["isAbnormal"]
    health_dict["alertSent"] = False
    
    # Store health data
    result = await db.health_data.insert_one(health_dict)
    health_dict["id"] = str(result.inserted_id)
    health_dict.pop("_id", None)
    
    # Send alerts if abnormal
    if analysis["isAbnormal"] and analysis["alerts"]:
        for alert in analysis["alerts"]:
            alert.userId = current_user_id
            # Store alert
            await db.health_alerts.insert_one({
                **alert.dict(),
                "healthDataId": health_dict["id"],
                "createdAt": datetime.utcnow()
            })
            
            # TODO: Send notification to user, doctor, and guardian
            # This would integrate with push notification service
    
    return HealthDataResponse(**health_dict)

@router.get("/", response_model=List[HealthDataResponse])
async def get_health_data(
    days: int = 7,
    current_user_id: str = Depends(get_current_user)
):
    db = get_database()
    
    start_date = datetime.utcnow() - timedelta(days=days)
    
    health_data_list = await db.health_data.find({
        "userId": current_user_id,
        "timestamp": {"$gte": start_date}
    }).sort("timestamp", -1).to_list(length=1000)
    
    for data in health_data_list:
        data["id"] = str(data["_id"])
        data.pop("_id", None)
    
    return [HealthDataResponse(**data) for data in health_data_list]

@router.get("/latest", response_model=HealthDataResponse)
async def get_latest_health_data(current_user_id: str = Depends(get_current_user)):
    db = get_database()
    
    health_data = await db.health_data.find_one(
        {"userId": current_user_id},
        sort=[("timestamp", -1)]
    )
    
    if not health_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No health data found"
        )
    
    health_data["id"] = str(health_data["_id"])
    health_data.pop("_id", None)
    
    return HealthDataResponse(**health_data)

@router.get("/alerts", response_model=List[dict])
async def get_health_alerts(current_user_id: str = Depends(get_current_user)):
    db = get_database()
    
    alerts = await db.health_alerts.find({
        "userId": current_user_id
    }).sort("timestamp", -1).to_list(length=100)
    
    for alert in alerts:
        alert["id"] = str(alert["_id"])
        alert.pop("_id", None)
    
    return alerts
