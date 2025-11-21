"""
Favorite model for MongoDB
"""
from typing import Dict, Any
from datetime import datetime
from bson import ObjectId

# Collection name
FAVORITE_COLLECTION = "favorites"

def favorite_to_dict(favorite_doc: Dict[str, Any]) -> Dict[str, Any]:
    """Convert MongoDB favorite document to dictionary"""
    return {
        "id": str(favorite_doc["_id"]),
        "traveler_id": str(favorite_doc.get("traveler_id")),
        "property_id": str(favorite_doc.get("property_id")),
        "created_at": favorite_doc.get("created_at", datetime.utcnow())
    }

def create_favorite_document(favorite_data: Dict[str, Any]) -> Dict[str, Any]:
    """Create MongoDB favorite document from data"""
    return {
        "traveler_id": ObjectId(favorite_data["traveler_id"]) if isinstance(favorite_data["traveler_id"], str) else favorite_data["traveler_id"],
        "property_id": ObjectId(favorite_data["property_id"]) if isinstance(favorite_data["property_id"], str) else favorite_data["property_id"],
        "created_at": datetime.utcnow()
    }

