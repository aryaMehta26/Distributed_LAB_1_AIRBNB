"""
Booking model for MongoDB
"""
from typing import Optional, Dict, Any
from datetime import datetime, date
from bson import ObjectId
from enum import Enum

class BookingStatus(str, Enum):
    PENDING = "PENDING"
    ACCEPTED = "ACCEPTED"
    CANCELLED = "CANCELLED"
    COMPLETED = "COMPLETED"

# Collection name
BOOKING_COLLECTION = "bookings"

def booking_to_dict(booking_doc: Dict[str, Any]) -> Dict[str, Any]:
    """Convert MongoDB booking document to dictionary"""
    return {
        "id": str(booking_doc["_id"]),
        "property_id": str(booking_doc.get("property_id")),
        "traveler_id": str(booking_doc.get("traveler_id")),
        "start_date": booking_doc.get("start_date"),
        "end_date": booking_doc.get("end_date"),
        "guests": booking_doc.get("guests"),
        "total_price": booking_doc.get("total_price"),
        "status": booking_doc.get("status", BookingStatus.PENDING),
        "created_at": booking_doc.get("created_at", datetime.utcnow()),
        "updated_at": booking_doc.get("updated_at", datetime.utcnow())
    }

def create_booking_document(booking_data: Dict[str, Any]) -> Dict[str, Any]:
    """Create MongoDB booking document from data"""
    from datetime import date as date_type
    now = datetime.utcnow()
    
    # Convert date objects to datetime objects for MongoDB
    start_date = booking_data["start_date"]
    end_date = booking_data["end_date"]
    if isinstance(start_date, date_type):
        start_date = datetime.combine(start_date, datetime.min.time())
    if isinstance(end_date, date_type):
        end_date = datetime.combine(end_date, datetime.min.time())
    
    return {
        "property_id": ObjectId(booking_data["property_id"]) if isinstance(booking_data["property_id"], str) else booking_data["property_id"],
        "traveler_id": ObjectId(booking_data["traveler_id"]) if isinstance(booking_data["traveler_id"], str) else booking_data["traveler_id"],
        "start_date": start_date,
        "end_date": end_date,
        "guests": booking_data["guests"],
        "total_price": booking_data["total_price"],
        "status": booking_data.get("status", BookingStatus.PENDING),
        "created_at": now,
        "updated_at": now
    }

def update_booking_document(existing: Dict[str, Any], updates: Dict[str, Any]) -> Dict[str, Any]:
    """Update booking document with new values"""
    updated = existing.copy()
    for key, value in updates.items():
        if value is not None:
            updated[key] = value
    updated["updated_at"] = datetime.utcnow()
    return updated
