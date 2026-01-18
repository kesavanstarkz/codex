from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "curex")

# Async client for FastAPI
client = AsyncIOMotorClient(MONGODB_URL)
database = client[DATABASE_NAME]

# Sync client for background tasks
sync_client = MongoClient(MONGODB_URL)
sync_database = sync_client[DATABASE_NAME]

async def init_db():
    """Initialize database connection and create indexes"""
    try:
        # Test connection
        await client.admin.command('ping')
        print("✅ Connected to MongoDB")
        
        # Create indexes
        await database.users.create_index("email", unique=True)
        await database.prescriptions.create_index("userId")
        await database.medicines.create_index("prescriptionId")
        await database.reminders.create_index("userId")
        await database.reminders.create_index([("userId", 1), ("scheduledTime", 1)])
        await database.health_data.create_index("userId")
        await database.health_data.create_index([("userId", 1), ("timestamp", -1)])
        await database.consultations.create_index("patientId")
        await database.consultations.create_index("doctorId")
        
        print("✅ Database indexes created")
    except Exception as e:
        print(f"❌ Database connection error: {e}")

def get_database():
    return database

def get_sync_database():
    return sync_database
