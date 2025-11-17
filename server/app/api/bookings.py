from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from typing import List, Optional
from datetime import date, datetime
from app.database import get_db
from app.models.booking import Booking, BookingStatus
from app.models.property import Property
from app.models.user import User, UserRole
from app.schemas.booking import BookingCreate, BookingUpdate, BookingResponse
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/bookings", tags=["Bookings"])

# DEVELOPMENT ONLY: Create booking without authentication (for testing)
@router.post("/dev", response_model=BookingResponse)
async def create_booking_dev(
    booking_data: BookingCreate,
    traveler_id: Optional[int] = Query(None, description="DEV ONLY: traveler id to save booking under"),
    db: Session = Depends(get_db)
):
    """Create a new booking without authentication (DEVELOPMENT ONLY)"""
    # Use provided traveler_id or default traveler user (ID 1)
    traveler_id = traveler_id or 1
    
    # Check if property exists
    property = db.query(Property).filter(Property.id == booking_data.property_id).first()
    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    
    # Check if guests exceed max capacity
    if booking_data.guests > property.max_guests:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Number of guests exceeds maximum capacity ({property.max_guests})"
        )
    
    # Calculate total price
    nights = (booking_data.end_date - booking_data.start_date).days
    total_price = property.price_per_night * nights
    
    # Create booking
    booking = Booking(
        property_id=booking_data.property_id,
        traveler_id=traveler_id,
        start_date=booking_data.start_date,
        end_date=booking_data.end_date,
        guests=booking_data.guests,
        total_price=total_price,
        status=BookingStatus.PENDING
    )
    
    db.add(booking)
    db.commit()
    db.refresh(booking)
    
    return booking

@router.post("", response_model=BookingResponse)
async def create_booking(
    booking_data: BookingCreate,
    traveler_id: Optional[int] = Query(None, description="DEV ONLY: traveler id to save booking under"),
    db: Session = Depends(get_db)
    # Temporarily removed authentication for testing
    # current_user: User = Depends(get_current_user)
):
    """Create a new booking (temporarily without authentication for testing)"""
    # Use provided traveler_id or default demo (ID 1)
    traveler_id = traveler_id or 1
    
    # Check if property exists
    property = db.query(Property).filter(Property.id == booking_data.property_id).first()
    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    
    # Check if user is not booking their own property
    if property.owner_id == traveler_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot book your own property"
        )
    
    # Check if guests exceed max capacity
    if booking_data.guests > property.max_guests:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Number of guests exceeds maximum capacity ({property.max_guests})"
        )
    
    # Calculate total price
    num_nights = (booking_data.end_date - booking_data.start_date).days
    if num_nights <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid date range"
        )
    total_price = property.price * num_nights
    
    # TODO: Check availability against existing bookings
    # This would require checking for overlapping date ranges with accepted bookings
    
    # Create booking
    new_booking = Booking(
        property_id=booking_data.property_id,
        traveler_id=traveler_id,
        start_date=booking_data.start_date,
        end_date=booking_data.end_date,
        guests=booking_data.guests,
        total_price=total_price,
        status=BookingStatus.PENDING
    )
    
    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)
    
    # Publish booking creation event to Kafka for async processing
    try:
        from app.utils.kafka_producer import publish_booking_event
        import os
        
        bookings_topic = os.getenv("KAFKA_BOOKINGS_TOPIC", "bookings")
        booking_data = {
            "id": new_booking.id,
            "property_id": new_booking.property_id,
            "traveler_id": new_booking.traveler_id,
            "start_date": new_booking.start_date.isoformat(),
            "end_date": new_booking.end_date.isoformat(),
            "guests": new_booking.guests,
            "total_price": new_booking.total_price,
            "status": new_booking.status.value,
            "created_at": new_booking.created_at.isoformat(),
            "updated_at": new_booking.updated_at.isoformat()
        }
        
        publish_booking_event(
            topic=bookings_topic,
            event_type="booking_created",
            booking_data=booking_data,
            key=str(new_booking.id)
        )
    except Exception as e:
        # Log error but don't fail the request
        import logging
        logger = logging.getLogger(__name__)
        logger.error(f"Failed to publish booking event to Kafka: {e}")
    
    # Return simple response format for frontend
    return {
        "id": new_booking.id,
        "status": new_booking.status.value,
        "property_id": new_booking.property_id,
        "traveler_id": new_booking.traveler_id,
        "start_date": new_booking.start_date.isoformat(),
        "end_date": new_booking.end_date.isoformat(),
        "guests": new_booking.guests,
        "total_price": new_booking.total_price,
        "created_at": new_booking.created_at.isoformat(),
        "updated_at": new_booking.updated_at.isoformat()
    }

@router.get("", response_model=List[BookingResponse])
async def get_bookings(
    role: Optional[str] = Query(None, description="Filter by role (traveler or owner)"),
    status: Optional[BookingStatus] = Query(None),
    owner_id: Optional[int] = Query(None, description="DEV ONLY: owner id to filter without auth"),
    traveler_id: Optional[int] = Query(None, description="DEV ONLY: traveler id to filter without auth"),
    db: Session = Depends(get_db)
):
    """Get bookings.

    DEV behavior: when role==owner and no authentication is provided, you can pass
    owner_id to filter bookings by property owner without a token.
    If owner_id is omitted, all bookings are returned for the owner view.
    Traveler view still returns demo traveler (ID 1).
    """
    query = db.query(Booking)

    # Owner view (unauth allowed via owner_id)
    if role == "owner":
        query = query.join(Property)
        if owner_id is not None:
            query = query.filter(Property.owner_id == owner_id)
    else:
        # Traveler view (DEV: allow explicit traveler_id; default to demo user 1)
        tid = traveler_id if traveler_id is not None else 1
        query = query.filter(Booking.traveler_id == tid)
    
    # Filter by status if provided
    if status:
        query = query.filter(Booking.status == status)
    
    # Order by created date (most recent first)
    bookings = query.order_by(Booking.created_at.desc()).all()
    
    # Convert to response format
    result = []
    for booking in bookings:
        booking_dict = BookingResponse(
            id=booking.id,
            property_id=booking.property_id,
            traveler_id=booking.traveler_id,
            start_date=booking.start_date,
            end_date=booking.end_date,
            guests=booking.guests,
            total_price=booking.total_price,
            status=booking.status,
            created_at=booking.created_at,
            updated_at=booking.updated_at,
            property={
                "id": booking.property.id,
                "name": booking.property.name,
                "location": booking.property.location,
                "photos": booking.property.photos or [],
                "price": booking.property.price,
                "owner": {
                    "id": booking.property.owner.id,
                    "name": booking.property.owner.name
                }
            } if booking.property else None,
            traveler={
                "id": booking.traveler.id,
                "name": booking.traveler.name,
                "email": booking.traveler.email,
                "avatar_url": booking.traveler.avatar_url
            } if booking.traveler else None
        )
        result.append(booking_dict)
    
    return result

@router.patch("/{booking_id}", response_model=BookingResponse)
async def update_booking_status(
    booking_id: int,
    booking_update: BookingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update booking status (owners can accept/decline, travelers can cancel)"""
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )
    
    # Check permissions
    property = booking.property
    
    # Owners can accept or decline pending bookings for their properties
    if current_user.role == UserRole.OWNER:
        if property.owner_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only manage bookings for your own properties"
            )
        
        if booking.status != BookingStatus.PENDING:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Can only update pending bookings"
            )
        
        if booking_update.status not in [BookingStatus.ACCEPTED, BookingStatus.CANCELLED]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Owners can only accept or decline bookings"
            )
    
    # Travelers can cancel their own bookings
    elif current_user.role == UserRole.TRAVELER:
        if booking.traveler_id != current_user.id:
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
    booking.status = booking_update.status
    booking.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(booking)
    
    return BookingResponse(
        id=booking.id,
        property_id=booking.property_id,
        traveler_id=booking.traveler_id,
        start_date=booking.start_date,
        end_date=booking.end_date,
        guests=booking.guests,
        total_price=booking.total_price,
        status=booking.status,
        created_at=booking.created_at,
        updated_at=booking.updated_at,
        property={
            "id": property.id,
            "name": property.name,
            "location": property.location,
            "photos": property.photos or [],
            "price": property.price
        } if property else None,
        traveler={
            "id": booking.traveler.id,
            "name": booking.traveler.name,
            "email": booking.traveler.email
        } if booking.traveler else None
    )

# DEVELOPMENT ONLY: Update booking without authentication
@router.patch("/{booking_id}/dev", response_model=BookingResponse)
async def update_booking_status_dev(
    booking_id: int,
    booking_update: BookingUpdate,
    db: Session = Depends(get_db)
):
    """DEV ONLY: Update booking status without authentication."""
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")

    # Perform minimal validation similar to normal flow
    if booking_update.status not in [BookingStatus.ACCEPTED, BookingStatus.CANCELLED, BookingStatus.PENDING]:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid status value")

    booking.status = booking_update.status
    booking.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(booking)

    property = booking.property
    return BookingResponse(
        id=booking.id,
        property_id=booking.property_id,
        traveler_id=booking.traveler_id,
        start_date=booking.start_date,
        end_date=booking.end_date,
        guests=booking.guests,
        total_price=booking.total_price,
        status=booking.status,
        created_at=booking.created_at,
        updated_at=booking.updated_at,
        property={
            "id": property.id,
            "name": property.name,
            "location": property.location,
            "photos": property.photos or [],
            "price": property.price
        } if property else None,
        traveler={
            "id": booking.traveler.id,
            "name": booking.traveler.name,
            "email": booking.traveler.email
        } if booking.traveler else None
    )
