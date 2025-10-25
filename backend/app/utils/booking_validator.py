"""Booking validation utilities"""
from datetime import date, timedelta
from typing import List, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import and_
from app.models.booking import Booking, BookingStatus

def check_date_overlap(start1: date, end1: date, start2: date, end2: date) -> bool:
    """Check if two date ranges overlap"""
    return start1 < end2 and end1 > start2

def get_property_bookings(db: Session, property_id: int, start_date: date, end_date: date) -> List[Booking]:
    """Get all accepted bookings for a property in date range"""
    return db.query(Booking).filter(
        and_(
            Booking.property_id == property_id,
            Booking.status == BookingStatus.ACCEPTED,
            Booking.start_date < end_date,
            Booking.end_date > start_date
        )
    ).all()

def validate_booking_dates(
    db: Session,
    property_id: int,
    start_date: date,
    end_date: date
) -> Tuple[bool, str]:
    """
    Validate if property is available for booking
    
    Returns:
        Tuple[bool, str]: (is_valid, error_message)
    """
    # Check dates are in future
    today = date.today()
    if start_date < today:
        return False, "Start date must be in the future"
    
    # Check end date is after start date
    if end_date <= start_date:
        return False, "End date must be after start date"
    
    # Check booking is not too long (max 30 days)
    duration = (end_date - start_date).days
    if duration > 30:
        return False, "Booking duration cannot exceed 30 days"
    
    # Check for overlapping bookings
    existing_bookings = get_property_bookings(db, property_id, start_date, end_date)
    if existing_bookings:
        return False, "Property is not available for selected dates"
    
    return True, ""

def calculate_total_price(price_per_night: float, start_date: date, end_date: date) -> float:
    """Calculate total price for booking"""
    num_nights = (end_date - start_date).days
    return price_per_night * num_nights
