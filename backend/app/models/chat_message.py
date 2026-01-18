from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from bson import ObjectId

class ChatMessageBase(BaseModel):
    consultationId: str
    senderId: str
    message: str
    messageType: str = "text"  # text, image, file

class ChatMessageCreate(ChatMessageBase):
    pass

class ChatMessageResponse(ChatMessageBase):
    id: str
    createdAt: datetime
    
    class Config:
        from_attributes = True
        json_encoders = {ObjectId: str}
