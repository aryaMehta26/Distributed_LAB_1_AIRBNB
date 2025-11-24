"""
Booking API endpoints with MongoDB
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from typing import List, Optional
from datetime import date, datetime
from app.database import get_db
from app.models.booking import BOOKING_COLLECTION, BookingStatus, booking_to_dict, create_booking_document, update_booking_document
from app.models.property import PROPERTY_COLLECTION, property_to_dict
from app.models.user import USER_COLLECTION, user_to_dict
from app.schemas.booking import BookingCreate, BookingUpdate, BookingResponse
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/bookings", tags=["Bookings"])

@router.post("", response_model=BookingResponse)
async def create_booking(
    booking_data: BookingCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Create a new booking (Authentication required - please login or signup)"""
    try:
        property_id = ObjectId(booking_data.property_id) if isinstance(booking_data.property_id, str) else booking_data.property_id
        traveler_id = ObjectId(current_user["id"])
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid ID format"
        )
    
    # Check if property exists
    property_doc = await db[PROPERTY_COLLECTION].find_one({"_id": property_id})
    if not property_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    
    prop_dict = property_to_dict(property_doc)
    
    # Check if user is not booking their own property
    if str(property_doc.get("owner_id")) == current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot book your own property"
        )
    
    # Check if guests exceed max capacity
    if booking_data.guests > prop_dict["max_guests"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Number of guests exceeds maximum capacity ({prop_dict['max_guests']})"
        )
    
    # Validate date range
    num_nights = (booking_data.end_date - booking_data.start_date).days
    if num_nights <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid date range"
        )
    
    # Check availability - find overlapping bookings
    # Convert date objects to datetime for MongoDB query
    from datetime import datetime as dt
    start_datetime = dt.combine(booking_data.start_date, dt.min.time()) if isinstance(booking_data.start_date, date) else booking_data.start_date
    end_datetime = dt.combine(booking_data.end_date, dt.min.time()) if isinstance(booking_data.end_date, date) else booking_data.end_date
    
    overlapping = await db[BOOKING_COLLECTION].find_one({
        "property_id": property_id,
        "status": {"$in": ["PENDING", "ACCEPTED"]},
        "$or": [
            {
                "start_date": {"$lte": start_datetime},
                "end_date": {"$gte": start_datetime}
            },
            {
                "start_date": {"$lte": end_datetime},
                "end_date": {"$gte": end_datetime}
            },
            {
                "start_date": {"$gte": start_datetime},
                "end_date": {"$lte": end_datetime}
            }
        ]
    })
    
    if overlapping:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Property is not available for the selected dates"
        )
    
    # Calculate total price
    total_price = prop_dict["price"] * num_nights
    
    # Create booking
    booking_doc = create_booking_document({
        "property_id": property_id,
        "traveler_id": traveler_id,
        "start_date": booking_data.start_date,
        "end_date": booking_data.end_date,
        "guests": booking_data.guests,
        "total_price": total_price,
        "status": BookingStatus.PENDING
    })
    
    result = await db[BOOKING_COLLECTION].insert_one(booking_doc)
    booking_doc["_id"] = result.inserted_id
    
    # Publish event to Kafka
    try:
        from app.utils.kafka_producer import publish_booking_event
        booking_dict_for_kafka = booking_to_dict(booking_doc)
        # Ensure IDs are strings
        booking_dict_for_kafka["id"] = str(booking_dict_for_kafka["id"])
        booking_dict_for_kafka["property_id"] = str(booking_dict_for_kafka["property_id"])
        booking_dict_for_kafka["traveler_id"] = str(booking_dict_for_kafka["traveler_id"])
        
        publish_booking_event(
            topic="booking-events",
            event_type="booking_created",
            booking_data=booking_dict_for_kafka
        )
    except Exception as e:
        print(f"Failed to publish booking event: {e}")
    
    # Get property and traveler info for response
    owner_id = property_doc.get("owner_id")
    owner_doc = await db[USER_COLLECTION].find_one({"_id": owner_id}) if owner_id else None
    traveler_doc = await db[USER_COLLECTION].find_one({"_id": traveler_id})
    
    booking_dict = booking_to_dict(booking_doc)
    return BookingResponse(
        id=booking_dict["id"],
        property_id=booking_dict["property_id"],
        traveler_id=booking_dict["traveler_id"],
        start_date=booking_dict["start_date"],
        end_date=booking_dict["end_date"],
        guests=booking_dict["guests"],
        total_price=booking_dict["total_price"],
        status=booking_dict["status"],
        created_at=booking_dict["created_at"],
        updated_at=booking_dict["updated_at"],
        property={
            "id": prop_dict["id"],
            "name": prop_dict["name"],
            "location": prop_dict["location"],
            "photos": prop_dict["photos"],
            "price": prop_dict["price"],
            "owner": user_to_dict(owner_doc) if owner_doc else None
        },
        traveler=user_to_dict(traveler_doc) if traveler_doc else None
    )

@router.get("", response_model=List[BookingResponse])
async def get_bookings(
    role: Optional[str] = Query(None, description="Filter by role (traveler or owner)"),
    status_filter: Optional[BookingStatus] = Query(None, alias="status"),
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get bookings for current user"""
    user_id = ObjectId(current_user["id"])
    user_role = current_user.get("role")
    
    query = {}
    
    # Build query based on role
    if role == "owner" or user_role == "OWNER":
        # Get properties owned by user
        properties = await db[PROPERTY_COLLECTION].find({"owner_id": user_id}).to_list(length=None)
        property_ids = [prop["_id"] for prop in properties]
        query["property_id"] = {"$in": property_ids}
    else:
        # Get bookings for traveler
        query["traveler_id"] = user_id
    
    # Filter by status if provided
    if status_filter:
        query["status"] = status_filter.value
    
    # Fetch bookings
    cursor = db[BOOKING_COLLECTION].find(query).sort("created_at", -1)
    bookings = await cursor.to_list(length=None)
    
    # Enrich with property and traveler info
    result = []
    for booking_doc in bookings:
        try:
            booking_dict = booking_to_dict(booking_doc)
            
            # Get property info
            property_id = booking_doc.get("property_id")
            property_doc = None
            prop_dict = None
            owner_doc = None
            
            if property_id:
                try:
                    property_doc = await db[PROPERTY_COLLECTION].find_one({"_id": property_id})
                    if property_doc:
                        prop_dict = property_to_dict(property_doc)
                        # Get owner info
                        owner_id = property_doc.get("owner_id")
                        if owner_id:
                            owner_doc = await db[USER_COLLECTION].find_one({"_id": owner_id})
                except Exception as e:
                    print(f"Error fetching property {property_id}: {e}")
                    # Continue without property info
            
            # Get traveler info
            traveler_doc = None
            traveler_id = booking_doc.get("traveler_id")
            if traveler_id:
                try:
                    traveler_doc = await db[USER_COLLECTION].find_one({"_id": traveler_id})
                except Exception as e:
                    print(f"Error fetching traveler {traveler_id}: {e}")
            
            result.append(BookingResponse(
                id=booking_dict["id"],
                property_id=booking_dict["property_id"],
                traveler_id=booking_dict["traveler_id"],
                start_date=booking_dict["start_date"],
                end_date=booking_dict["end_date"],
                guests=booking_dict["guests"],
                total_price=booking_dict["total_price"],
                status=booking_dict["status"],
                created_at=booking_dict["created_at"],
                updated_at=booking_dict["updated_at"],
                property={
                    "id": prop_dict["id"],
                    "name": prop_dict["name"],
                    "location": prop_dict["location"],
                    "photos": prop_dict.get("photos", []),
                    "price": prop_dict["price"],
                    "owner": user_to_dict(owner_doc) if owner_doc else None
                } if prop_dict else None,
                traveler=user_to_dict(traveler_doc) if traveler_doc else None
            ))
        except Exception as e:
            print(f"Error processing booking {booking_doc.get('_id')}: {e}")
            # Skip this booking if there's an error, but log it
            continue
    
    return result

@router.patch("/{booking_id}", response_model=BookingResponse)
async def update_booking_status(
    booking_id: str,
    booking_update: BookingUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Update booking status (owners can accept/decline, travelers can cancel)"""
    try:
        booking_obj_id = ObjectId(booking_id)
        user_id = ObjectId(current_user["id"])
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid ID format"
        )
    
    # Find booking
    booking_doc = await db[BOOKING_COLLECTION].find_one({"_id": booking_obj_id})
    if not booking_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )
    
    # Get property to check ownership
    property_id = booking_doc.get("property_id")
    property_doc = await db[PROPERTY_COLLECTION].find_one({"_id": property_id})
    if not property_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    
    user_role = current_user.get("role")
    current_status = booking_doc.get("status")
    
    # Check permissions
    if user_role == "OWNER":
        # Owners can accept or decline pending bookings for their properties
        if str(property_doc.get("owner_id")) != current_user["id"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only manage bookings for your own properties"
            )
        
        if current_status != "PENDING":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Can only update pending bookings"
            )
        
        if booking_update.status not in [BookingStatus.ACCEPTED, BookingStatus.CANCELLED]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Owners can only accept or decline bookings"
            )
    
    elif user_role == "TRAVELER":
        # Travelers can cancel their own bookings
        if str(booking_doc.get("traveler_id")) != current_user["id"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only manage your own bookings"
            )
        
        if booking_update.status != BookingStatus.CANCELLED:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Travelers can only cancel bookings"
            )
    
    # Update booking status
    updated_doc = update_booking_document(booking_doc, {"status": booking_update.status.value})
    await db[BOOKING_COLLECTION].update_one(
        {"_id": booking_obj_id},
        {"$set": updated_doc}
    )
    
    # Fetch updated booking
    updated_booking = await db[BOOKING_COLLECTION].find_one({"_id": booking_obj_id})
    booking_dict = booking_to_dict(updated_booking)
    
    # Get related data for response
    prop_dict = property_to_dict(property_doc)
    owner_id = property_doc.get("owner_id")
    owner_doc = await db[USER_COLLECTION].find_one({"_id": owner_id}) if owner_id else None
    traveler_id = updated_booking.get("traveler_id")
    traveler_doc = await db[USER_COLLECTION].find_one({"_id": traveler_id}) if traveler_id else None
    
    return BookingResponse(
        id=booking_dict["id"],
        property_id=booking_dict["property_id"],
        traveler_id=booking_dict["traveler_id"],
        start_date=booking_dict["start_date"],
        end_date=booking_dict["end_date"],
        guests=booking_dict["guests"],
        total_price=booking_dict["total_price"],
        status=booking_dict["status"],
        created_at=booking_dict["created_at"],
        updated_at=booking_dict["updated_at"],
        property={
            "id": prop_dict["id"],
            "name": prop_dict["name"],
            "location": prop_dict["location"],
            "photos": prop_dict["photos"],
            "price": prop_dict["price"],
            "owner": user_to_dict(owner_doc) if owner_doc else None
        },
        traveler=user_to_dict(traveler_doc) if traveler_doc else None
    )
