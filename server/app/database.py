"""
MongoDB database connection using Motor (async driver)
"""
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.config import settings
from typing import Optional

# Global MongoDB client
_client: Optional[AsyncIOMotorClient] = None
_database: Optional[AsyncIOMotorDatabase] = None

def get_mongodb_client() -> AsyncIOMotorClient:
    """Get or create MongoDB client"""
    global _client
    if _client is None:
        _client = AsyncIOMotorClient(
            settings.MONGODB_CONNECTION_STRING,
            maxPoolSize=50,
            minPoolSize=10,
            serverSelectionTimeoutMS=5000
        )
    return _client

def get_database() -> AsyncIOMotorDatabase:
    """Get MongoDB database instance"""
    global _database
    if _database is None:
        client = get_mongodb_client()
        _database = client[settings.MONGODB_DB_NAME]
    return _database

async def close_mongodb_connection():
    """Close MongoDB connection"""
    global _client, _database
    if _client:
        _client.close()
        _client = None
        _database = None

async def ping_database() -> bool:
    """Check if database connection is alive"""
    try:
        client = get_mongodb_client()
        await client.admin.command('ping')
        return True
    except Exception:
        return False

# Dependency for FastAPI
async def get_db() -> AsyncIOMotorDatabase:
    """Dependency to get database instance"""
    db = get_database()
    return db
