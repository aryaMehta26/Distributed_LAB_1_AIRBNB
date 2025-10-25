from pydantic import BaseModel, Field, validator
from datetime import date, datetime
from typing import Optional
from app.models.booking import BookingStatus

class BookingBase(BaseModel):
    property_id: int
    start_date: date
    end_date: date
    guests: int = Field(..., ge=1)
    
    @validator('end_date')
    def validate_dates(cls, v, values):
        if 'start_date' in values and v <= values['start_date']:
            raise ValueError('End date must be after start date')
        return v

class BookingCreate(BookingBase):
    pass

class BookingUpdate(BaseModel):
    status: BookingStatus

class BookingResponse(BookingBase):
    id: int
    traveler_id: int
    total_price: float
    status: BookingStatus
    created_at: datetime
    updated_at: datetime
    property: Optional[dict] = None
    traveler: Optional[dict] = None
    
    class Config:
        from_attributes = True
