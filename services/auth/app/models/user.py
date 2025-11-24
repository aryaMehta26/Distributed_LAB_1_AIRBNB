"""
User model for MongoDB
"""
from typing import Optional, List, Dict, Any
from datetime import datetime
from bson import ObjectId
from enum import Enum

class UserRole(str, Enum):
    TRAVELER = "TRAVELER"
    OWNER = "OWNER"

# Collection name
USER_COLLECTION = "users"

def user_to_dict(user_doc: Dict[str, Any], include_password: bool = False) -> Dict[str, Any]:
    """Convert MongoDB user document to dictionary"""
    result = {
        "id": str(user_doc["_id"]),
        "email": user_doc.get("email"),
        "name": user_doc.get("name"),
        "role": user_doc.get("role"),
        "phone": user_doc.get("phone"),
        "about": user_doc.get("about"),
        "city": user_doc.get("city"),
        "state": user_doc.get("state"),
        "country": user_doc.get("country"),
        "languages": user_doc.get("languages", []),
        "gender": user_doc.get("gender"),
        "avatar_url": user_doc.get("avatar_url"),
        "created_at": user_doc.get("created_at", datetime.utcnow()),
        "updated_at": user_doc.get("updated_at", datetime.utcnow())
    }
    if include_password:
        result["password_hash"] = user_doc.get("password_hash")
    return result

def create_user_document(user_data: Dict[str, Any]) -> Dict[str, Any]:
    """Create MongoDB user document from data"""
    now = datetime.utcnow()
    return {
        "email": user_data["email"],
        "name": user_data["name"],
        "role": user_data["role"],
        "password_hash": user_data.get("password_hash"),
        "phone": user_data.get("phone"),
        "about": user_data.get("about"),
        "city": user_data.get("city"),
        "state": user_data.get("state"),
        "country": user_data.get("country"),
        "languages": user_data.get("languages", []),
        "gender": user_data.get("gender"),
        "avatar_url": user_data.get("avatar_url"),
        "created_at": now,
        "updated_at": now
    }

def update_user_document(existing: Dict[str, Any], updates: Dict[str, Any]) -> Dict[str, Any]:
    """Update user document with new values"""
    updated = existing.copy()
    # Fields that can be set to None to clear them
    clearable_fields = ['phone', 'about', 'city', 'state', 'country', 'languages', 'gender', 'avatar_url']
    
    for key, value in updates.items():
        # Always update if the key is in updates (even if None for clearable fields)
        if key in clearable_fields:
            updated[key] = value  # Allow None to clear the field
        elif value is not None:
            updated[key] = value
    
    updated["updated_at"] = datetime.utcnow()
    return updated
