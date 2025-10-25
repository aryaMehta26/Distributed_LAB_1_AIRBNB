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

@router.post("/", response_model=BookingResponse)
async def create_booking(
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new booking (travelers only)"""
    if current_user.role != UserRole.TRAVELER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only travelers can create bookings"
        )
    
    # Check if property exists
    property = db.query(Property).filter(Property.id == booking_data.property_id).first()
    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    
    # Check if user is not booking their own property
    if property.owner_id == current_user.id:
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
        traveler_id=current_user.id,
        start_date=booking_data.start_date,
        end_date=booking_data.end_date,
        guests=booking_data.guests,
        total_price=total_price,
        status=BookingStatus.PENDING
    )
    
    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)
    
    return BookingResponse(
        id=new_booking.id,
        property_id=new_booking.property_id,
        traveler_id=new_booking.traveler_id,
        start_date=new_booking.start_date,
        end_date=new_booking.end_date,
        guests=new_booking.guests,
        total_price=new_booking.total_price,
        status=new_booking.status,
        created_at=new_booking.created_at,
        updated_at=new_booking.updated_at,
        property={
            "id": property.id,
            "name": property.name,
            "location": property.location,
            "photos": property.photos or [],
            "price": property.price
        },
        traveler={
            "id": current_user.id,
            "name": current_user.name,
            "email": current_user.email
        }
    )

@router.get("/", response_model=List[BookingResponse])
async def get_bookings(
    role: Optional[str] = Query(None, description="Filter by role (traveler or owner)"),
    status: Optional[BookingStatus] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get bookings for current user (as traveler or owner)"""
    query = db.query(Booking)
    
    # Filter based on user role
    if role == "traveler" or (not role and current_user.role == UserRole.TRAVELER):
        query = query.filter(Booking.traveler_id == current_user.id)
    elif role == "owner" or (not role and current_user.role == UserRole.OWNER):
        # Get bookings for properties owned by the current user
        query = query.join(Property).filter(Property.owner_id == current_user.id)
    else:
        # Default: show user's bookings based on their role
        if current_user.role == UserRole.TRAVELER:
            query = query.filter(Booking.traveler_id == current_user.id)
        else:
            query = query.join(Property).filter(Property.owner_id == current_user.id)
    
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
