from fastapi import APIRouter, HTTPException, Depends, status
from typing import List
from bson import ObjectId
from datetime import datetime, timedelta
from app.models.reminder import ReminderCreate, ReminderResponse, ReminderUpdate
from app.utils.auth import get_current_user
from app.database import get_database
from app.services.reminder_scheduler import ReminderScheduler

router = APIRouter()

@router.post("/", response_model=ReminderResponse)
async def create_reminder(
    reminder_data: ReminderCreate,
    current_user_id: str = Depends(get_current_user)
):
    db = get_database()
    
    reminder = reminder_data.dict()
    reminder["userId"] = current_user_id
    reminder["isTaken"] = False
    reminder["missed"] = False
    reminder["createdAt"] = datetime.utcnow()
    
    result = await db.reminders.insert_one(reminder)
    reminder["id"] = str(result.inserted_id)
    reminder.pop("_id", None)
    
    # Schedule reminder
    await ReminderScheduler.schedule_reminder(reminder)
    
    return ReminderResponse(**reminder)

@router.get("/", response_model=List[ReminderResponse])
async def get_reminders(
    current_user_id: str = Depends(get_current_user),
    upcoming: bool = False
):
    db = get_database()
    
    query = {"userId": current_user_id}
    if upcoming:
        query["scheduledTime"] = {"$gte": datetime.utcnow()}
        query["isTaken"] = False
    
    reminders = await db.reminders.find(query).sort("scheduledTime", 1).to_list(length=100)
    
    for rem in reminders:
        rem["id"] = str(rem["_id"])
        rem.pop("_id", None)
    
    return [ReminderResponse(**rem) for rem in reminders]

@router.patch("/{reminder_id}", response_model=ReminderResponse)
async def update_reminder(
    reminder_id: str,
    reminder_update: ReminderUpdate,
    current_user_id: str = Depends(get_current_user)
):
    db = get_database()
    
    reminder = await db.reminders.find_one({
        "_id": ObjectId(reminder_id),
        "userId": current_user_id
    })
    
    if not reminder:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reminder not found"
        )
    
    update_data = reminder_update.dict(exclude_unset=True)
    if update_data.get("isTaken"):
        update_data["takenAt"] = datetime.utcnow()
    
    await db.reminders.update_one(
        {"_id": ObjectId(reminder_id)},
        {"$set": update_data}
    )
    
    updated_reminder = await db.reminders.find_one({"_id": ObjectId(reminder_id)})
    updated_reminder["id"] = str(updated_reminder["_id"])
    updated_reminder.pop("_id", None)
    
    return ReminderResponse(**updated_reminder)

@router.get("/stats")
async def get_reminder_stats(current_user_id: str = Depends(get_current_user)):
    db = get_database()
    
    total = await db.reminders.count_documents({"userId": current_user_id})
    taken = await db.reminders.count_documents({
        "userId": current_user_id,
        "isTaken": True
    })
    missed = await db.reminders.count_documents({
        "userId": current_user_id,
        "missed": True
    })
    upcoming = await db.reminders.count_documents({
        "userId": current_user_id,
        "scheduledTime": {"$gte": datetime.utcnow()},
        "isTaken": False
    })
    
    adherence_rate = (taken / total * 100) if total > 0 else 0
    
    return {
        "total": total,
        "taken": taken,
        "missed": missed,
        "upcoming": upcoming,
        "adherenceRate": round(adherence_rate, 2)
    }
