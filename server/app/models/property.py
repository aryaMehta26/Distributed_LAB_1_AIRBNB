from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base

class Property(Base):
    __tablename__ = "properties"
    
    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(200), nullable=False)
    type = Column(String(50), nullable=False)  # Apartment, House, Villa, etc.
    location = Column(String(300), nullable=False)
    description = Column(Text)
    photos = Column(JSON)  # List of photo URLs
    amenities = Column(JSON)  # List of amenities
    price = Column(Float, nullable=False)
    bedrooms = Column(Integer, default=1)
    bathrooms = Column(Integer, default=1)
    max_guests = Column(Integer, default=2)
    availability = Column(JSON)  # Available dates
    rating = Column(Float, default=0)
    total_reviews = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    owner = relationship("User", back_populates="properties")
    bookings = relationship("Booking", back_populates="property", cascade="all, delete-orphan")
    favorites = relationship("Favorite", back_populates="property", cascade="all, delete-orphan")
