"""
WebSocket Signaling Server for WebRTC
Handles offer/answer exchange, ICE candidates, and chat messages
"""
import socketio
from typing import Dict, List, Optional
from datetime import datetime
from bson import ObjectId
from app.database import get_database
import os

# Create SocketIO server with CORS enabled
sio = socketio.AsyncServer(
    cors_allowed_origins="*",
    async_mode='asgi',
    logger=True,
    engineio_logger=True
)

# Store active rooms: {room_id: {user_id: socket_id}}
active_rooms: Dict[str, Dict[str, str]] = {}

def get_user_id_from_token(token: str) -> str:
    """Extract user ID from JWT token"""
    from jose import jwt
    from app.utils.auth import SECRET_KEY, ALGORITHM
    
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise Exception("No user ID in token")
        return user_id
    except Exception as e:
        raise Exception(f"Invalid token: {str(e)}")

async def verify_socket_auth(sid: str, auth: Optional[Dict]) -> Optional[str]:
    """Verify authentication token from socket connection"""
    if not auth or 'token' not in auth:
        return None
    
    try:
        user_id = get_user_id_from_token(auth['token'])
        return user_id
    except Exception as e:
        print(f"Socket auth error: {e}")
        return None

@sio.event
async def connect(sid: str, environ: dict, auth: Optional[Dict]):
    """Handle new socket connection"""
    print(f"🔌 New connection attempt: {sid}")
    
    user_id = await verify_socket_auth(sid, auth)
    if not user_id:
        print(f"❌ Authentication failed for socket: {sid}")
        await sio.disconnect(sid)
        return False
    
    print(f"✅ Authenticated user {user_id} connected: {sid}")
    return True

@sio.event
async def disconnect(sid: str):
    """Handle socket disconnection"""
    print(f"🔌 Disconnect: {sid}")
    
    # Remove user from all rooms
    for room_id, users in list(active_rooms.items()):
        if sid in users.values():
            user_id = [uid for uid, socket_id in users.items() if socket_id == sid][0]
            del users[user_id]
            if not users:
                del active_rooms[room_id]
            else:
                # Notify other participant
                await sio.emit('user-left', {'userId': user_id}, room=room_id, skip_sid=sid)
            print(f"User {user_id} left room {room_id}")

@sio.on('join-room')
async def join_room(sid: str, data: Dict):
    """Join a consultation room"""
    try:
        consultation_id = data.get('consultationId')
        user_id = data.get('userId')
        
        if not consultation_id or not user_id:
            await sio.emit('error', {'message': 'Missing consultationId or userId'}, room=sid)
            return
        
        room_id = f"consultation_{consultation_id}"
        
        # Verify user has access to this consultation
        db = get_database()
        consultation = await db.consultations.find_one({"_id": ObjectId(consultation_id)})
        if not consultation:
            await sio.emit('error', {'message': 'Consultation not found'}, room=sid)
            return
        
        if consultation.get('patientId') != user_id and consultation.get('doctorId') != user_id:
            await sio.emit('error', {'message': 'Unauthorized access to consultation'}, room=sid)
            return
        
        # Add user to room
        if room_id not in active_rooms:
            active_rooms[room_id] = {}
        
        active_rooms[room_id][user_id] = sid
        await sio.enter_room(sid, room_id)
        
        print(f"✅ User {user_id} joined room {room_id}")
        await sio.emit('joined-room', {'roomId': room_id, 'userId': user_id}, room=sid)
        
        # Notify other participants
        await sio.emit('user-joined', {'userId': user_id}, room=room_id, skip_sid=sid)
        
    except Exception as e:
        print(f"Error in join-room: {e}")
        await sio.emit('error', {'message': str(e)}, room=sid)

@sio.on('leave-room')
async def leave_room(sid: str, data: Dict):
    """Leave a consultation room"""
    try:
        consultation_id = data.get('consultationId')
        user_id = data.get('userId')
        room_id = f"consultation_{consultation_id}"
        
        if room_id in active_rooms and user_id in active_rooms[room_id]:
            del active_rooms[room_id][user_id]
            if not active_rooms[room_id]:
                del active_rooms[room_id]
        
        await sio.leave_room(sid, room_id)
        await sio.emit('left-room', {'roomId': room_id}, room=sid)
        await sio.emit('user-left', {'userId': user_id}, room=room_id, skip_sid=sid)
        
    except Exception as e:
        print(f"Error in leave-room: {e}")

@sio.event
async def offer(sid: str, data: Dict):
    """Handle WebRTC offer"""
    try:
        consultation_id = data.get('consultationId')
        offer = data.get('offer')
        from_user_id = data.get('userId')
        
        if not consultation_id or not offer or not from_user_id:
            await sio.emit('error', {'message': 'Missing required fields'}, room=sid)
            return
        
        room_id = f"consultation_{consultation_id}"
        
        # Forward offer to other participants
        await sio.emit('offer', {
            'offer': offer,
            'fromUserId': from_user_id
        }, room=room_id, skip_sid=sid)
        
        print(f"📤 Offer forwarded in room {room_id} from {from_user_id}")
        
    except Exception as e:
        print(f"Error in offer: {e}")
        await sio.emit('error', {'message': str(e)}, room=sid)

@sio.event
async def answer(sid: str, data: Dict):
    """Handle WebRTC answer"""
    try:
        consultation_id = data.get('consultationId')
        answer = data.get('answer')
        from_user_id = data.get('userId')
        
        if not consultation_id or not answer or not from_user_id:
            await sio.emit('error', {'message': 'Missing required fields'}, room=sid)
            return
        
        room_id = f"consultation_{consultation_id}"
        
        # Forward answer to other participants
        await sio.emit('answer', {
            'answer': answer,
            'fromUserId': from_user_id
        }, room=room_id, skip_sid=sid)
        
        print(f"📥 Answer forwarded in room {room_id} from {from_user_id}")
        
    except Exception as e:
        print(f"Error in answer: {e}")
        await sio.emit('error', {'message': str(e)}, room=sid)

@sio.on('ice-candidate')
async def ice_candidate(sid: str, data: Dict):
    """Handle ICE candidate"""
    try:
        consultation_id = data.get('consultationId')
        candidate = data.get('candidate')
        from_user_id = data.get('userId')
        
        if not consultation_id or not candidate or not from_user_id:
            return
        
        room_id = f"consultation_{consultation_id}"
        
        # Forward ICE candidate to other participants
        await sio.emit('ice-candidate', {
            'candidate': candidate,
            'fromUserId': from_user_id
        }, room=room_id, skip_sid=sid)
        
    except Exception as e:
        print(f"Error in ice-candidate: {e}")

@sio.on('chat-message')
async def chat_message(sid: str, data: Dict):
    """Handle chat message and save to database"""
    try:
        consultation_id = data.get('consultationId')
        sender_id = data.get('userId')
        message = data.get('message')
        message_type = data.get('messageType', 'text')
        
        if not consultation_id or not sender_id or not message:
            await sio.emit('error', {'message': 'Missing required fields'}, room=sid)
            return
        
        # Save message to database
        db = get_database()
        chat_message = {
            'consultationId': consultation_id,
            'senderId': sender_id,
            'message': message,
            'messageType': message_type,
            'createdAt': datetime.utcnow()
        }
        
        result = await db.chat_messages.insert_one(chat_message)
        chat_message['id'] = str(result.inserted_id)
        chat_message['_id'] = str(result.inserted_id)
        
        room_id = f"consultation_{consultation_id}"
        
        # Broadcast message to all participants in room
        await sio.emit('chat-message', {
            'id': chat_message['id'],
            'consultationId': consultation_id,
            'senderId': sender_id,
            'message': message,
            'messageType': message_type,
            'createdAt': chat_message['createdAt'].isoformat()
        }, room=room_id)
        
        print(f"💬 Chat message saved and broadcasted in room {room_id}")
        
    except Exception as e:
        print(f"Error in chat-message: {e}")
        await sio.emit('error', {'message': str(e)}, room=sid)

@sio.on('end-call')
async def end_call(sid: str, data: Dict):
    """Handle call end"""
    try:
        consultation_id = data.get('consultationId')
        user_id = data.get('userId')
        
        if not consultation_id or not user_id:
            return
        
        room_id = f"consultation_{consultation_id}"
        
        # Update consultation status
        db = get_database()
        await db.consultations.update_one(
            {"_id": ObjectId(consultation_id)},
            {"$set": {"status": "completed", "updatedAt": datetime.utcnow()}}
        )
        
        # Notify other participants
        await sio.emit('call-ended', {'userId': user_id}, room=room_id, skip_sid=sid)
        
        print(f"📞 Call ended in room {room_id} by {user_id}")
        
    except Exception as e:
        print(f"Error in end-call: {e}")
