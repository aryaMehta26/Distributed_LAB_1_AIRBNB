from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime, date

class PropertyBase(BaseModel):
    name: str
    type: str
    location: str
    description: Optional[str] = None
    price: float = Field(..., gt=0)
    bedrooms: int = Field(default=1, ge=1)
    bathrooms: int = Field(default=1, ge=1)
    max_guests: int = Field(default=2, ge=1)

class PropertyCreate(PropertyBase):
    photos: Optional[List[str]] = []
    amenities: Optional[List[str]] = []
    # Accept either an object or an array for availability (frontend may send [])
    availability: Optional[Any] = {}

class PropertyUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = Field(None, gt=0)
    bedrooms: Optional[int] = Field(None, ge=1)
    bathrooms: Optional[int] = Field(None, ge=1)
    max_guests: Optional[int] = Field(None, ge=1)
    photos: Optional[List[str]] = None
    amenities: Optional[List[str]] = None
    # Accept any JSON shape for updates
    availability: Optional[Any] = None

class PropertyResponse(PropertyBase):
    id: str  # MongoDB ObjectId as string
    owner_id: str  # MongoDB ObjectId as string
    photos: List[str] = []
    amenities: List[str] = []
    # Response should handle either object or array stored in DB
    availability: Any = {}
    rating: float = 0
    total_reviews: int = 0
    created_at: datetime
    updated_at: datetime
    owner: Optional[dict] = None
    is_favorite: Optional[bool] = False
    
    class Config:
        from_attributes = True

class PropertySearch(BaseModel):
    location: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    guests: Optional[int] = Field(None, ge=1)
    min_price: Optional[float] = Field(None, ge=0)
    max_price: Optional[float] = Field(None, ge=0)
    property_type: Optional[str] = None
    amenities: Optional[List[str]] = None
