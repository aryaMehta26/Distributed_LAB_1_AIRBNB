"""
Property model for MongoDB
"""
from typing import Optional, List, Dict, Any
from datetime import datetime
from bson import ObjectId

# Collection name
PROPERTY_COLLECTION = "properties"

def property_to_dict(property_doc: Dict[str, Any]) -> Dict[str, Any]:
    """Convert MongoDB property document to dictionary"""
    return {
        "id": str(property_doc["_id"]),
        "owner_id": str(property_doc.get("owner_id")),
        "name": property_doc.get("name"),
        "type": property_doc.get("type"),
        "location": property_doc.get("location"),
        "description": property_doc.get("description"),
        "photos": property_doc.get("photos", []),
        "amenities": property_doc.get("amenities", []),
        "price": property_doc.get("price"),
        "bedrooms": property_doc.get("bedrooms", 1),
        "bathrooms": property_doc.get("bathrooms", 1),
        "max_guests": property_doc.get("max_guests", 2),
        "availability": property_doc.get("availability", {}),
        "rating": property_doc.get("rating", 0.0),
        "total_reviews": property_doc.get("total_reviews", 0),
        "created_at": property_doc.get("created_at", datetime.utcnow()),
        "updated_at": property_doc.get("updated_at", datetime.utcnow())
    }

def create_property_document(property_data: Dict[str, Any]) -> Dict[str, Any]:
    """Create MongoDB property document from data"""
    now = datetime.utcnow()
    return {
        "owner_id": ObjectId(property_data["owner_id"]) if isinstance(property_data["owner_id"], str) else property_data["owner_id"],
        "name": property_data["name"],
        "type": property_data["type"],
        "location": property_data["location"],
        "description": property_data.get("description"),
        "photos": property_data.get("photos", []),
        "amenities": property_data.get("amenities", []),
        "price": property_data["price"],
        "bedrooms": property_data.get("bedrooms", 1),
        "bathrooms": property_data.get("bathrooms", 1),
        "max_guests": property_data.get("max_guests", 2),
        "availability": property_data.get("availability", {}),
        "rating": property_data.get("rating", 0.0),
        "total_reviews": property_data.get("total_reviews", 0),
        "created_at": now,
        "updated_at": now
    }

def update_property_document(existing: Dict[str, Any], updates: Dict[str, Any]) -> Dict[str, Any]:
    """Update property document with new values"""
    updated = existing.copy()
    for key, value in updates.items():
        if value is not None:
            if key == "owner_id" and isinstance(value, str):
                updated[key] = ObjectId(value)
            else:
                updated[key] = value
    updated["updated_at"] = datetime.utcnow()
    return updated
