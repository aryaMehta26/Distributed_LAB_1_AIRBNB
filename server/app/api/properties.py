from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File, Form
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from typing import List, Optional
from datetime import date
import json
import os
import uuid
from app.database import get_db
from app.models.property import Property
from app.models.user import User
from app.models.favorite import Favorite
from app.schemas.property import PropertyCreate, PropertyUpdate, PropertyResponse, PropertySearch
from app.utils.auth import get_current_user, get_current_owner
from app.config import settings

router = APIRouter(prefix="/api/properties", tags=["Properties"])

@router.get("", response_model=List[PropertyResponse])
async def get_properties(
    owner_id: Optional[int] = Query(None, description="Filter by owner ID"),
    db: Session = Depends(get_db)
):
    """Get properties with optional owner filtering"""
    query = db.query(Property)
    
    # Filter by owner if specified
    if owner_id:
        query = query.filter(Property.owner_id == owner_id)
    
    properties = query.order_by(Property.created_at.desc()).all()
    
    # Convert to response format
    result = []
    for prop in properties:
        result.append(PropertyResponse(
            id=prop.id,
            owner_id=prop.owner_id,
            name=prop.name,
            type=prop.type,
            location=prop.location,
            description=prop.description,
            photos=prop.photos or [],
            amenities=prop.amenities or [],
            price=prop.price,
            bedrooms=prop.bedrooms,
            bathrooms=prop.bathrooms,
            max_guests=prop.max_guests,
            rating=prop.rating,
            total_reviews=prop.total_reviews,
            availability=prop.availability or {},
            created_at=prop.created_at,
            updated_at=prop.updated_at,
            owner={
                "id": prop.owner.id,
                "name": prop.owner.name,
                "email": prop.owner.email,
                "avatar_url": prop.owner.avatar_url
            }
        ))
    
    return result

@router.get("/search")
async def search_properties(
    location: Optional[str] = Query(None),
    start: Optional[date] = Query(None),
    end: Optional[date] = Query(None),
    guests: Optional[int] = Query(None, ge=1),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    property_type: Optional[str] = Query(None),
    page: Optional[int] = Query(1, ge=1),
    pageSize: Optional[int] = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Search properties with filters"""
    query = db.query(Property)
    
    # Apply filters
    if location:
        query = query.filter(Property.location.ilike(f"%{location}%"))
    
    if guests:
        query = query.filter(Property.max_guests >= guests)
    
    if min_price:
        query = query.filter(Property.price >= min_price)
    
    if max_price:
        query = query.filter(Property.price <= max_price)
    
    if property_type:
        query = query.filter(Property.type == property_type)
    
    # TODO: Add availability filtering based on start and end dates
    # This would require checking the availability JSON field or related bookings
    
    # Get total count before pagination
    total = query.count()
    
    # Apply pagination
    offset = (page - 1) * pageSize
    properties = query.offset(offset).limit(pageSize).all()
    
    # Convert to response format
    items = []
    for prop in properties:
        # Simple format for search results
        item = {
            "id": prop.id,
            "name": prop.name,
            "location": prop.location,
            "price": prop.price,
            "image": prop.photos[0] if prop.photos and len(prop.photos) > 0 else "https://picsum.photos/seed/default/800/400",
            "photos": prop.photos or [],
            "bedrooms": prop.bedrooms,
            "bathrooms": prop.bathrooms,
            "rating": prop.rating,
            "total_reviews": prop.total_reviews
        }
        items.append(item)
    
    # Return in format expected by frontend
    return {
        "items": items,
        "total": total
    }

@router.get("/{property_id}", response_model=PropertyResponse)
async def get_property(
    property_id: int,
    db: Session = Depends(get_db)
):
    """Get a specific property by ID"""
    property = db.query(Property).filter(Property.id == property_id).first()
    
    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    
    response = PropertyResponse(
        id=property.id,
        owner_id=property.owner_id,
        name=property.name,
        type=property.type,
        location=property.location,
        description=property.description,
        price=property.price,
        bedrooms=property.bedrooms,
        bathrooms=property.bathrooms,
        max_guests=property.max_guests,
        photos=property.photos or [],
        amenities=property.amenities or [],
        availability=property.availability or {},
        rating=property.rating,
        total_reviews=property.total_reviews,
        created_at=property.created_at,
        updated_at=property.updated_at,
        owner={
            "id": property.owner.id,
            "name": property.owner.name,
            "avatar_url": property.owner.avatar_url,
            "email": property.owner.email
        } if property.owner else None
    )
    
    return response

@router.post("/", response_model=PropertyResponse)
@router.post("", response_model=PropertyResponse)
async def create_property(
    property_data: PropertyCreate,
    owner_id: Optional[int] = Query(3, description="Owner ID for development"),
    db: Session = Depends(get_db)
):
    """Create a new property (DEV: no auth required)"""
    new_property = Property(
        owner_id=owner_id,
        name=property_data.name,
        type=property_data.type,
        location=property_data.location,
        description=property_data.description,
        price=property_data.price,
        bedrooms=property_data.bedrooms,
        bathrooms=property_data.bathrooms,
        max_guests=property_data.max_guests,
        photos=property_data.photos,
        amenities=property_data.amenities,
        availability=property_data.availability
    )
    
    db.add(new_property)
    db.commit()
    db.refresh(new_property)
    
    return PropertyResponse(
        id=new_property.id,
        owner_id=new_property.owner_id,
        name=new_property.name,
        type=new_property.type,
        location=new_property.location,
        description=new_property.description,
        price=new_property.price,
        bedrooms=new_property.bedrooms,
        bathrooms=new_property.bathrooms,
        max_guests=new_property.max_guests,
        photos=new_property.photos or [],
        amenities=new_property.amenities or [],
        availability=new_property.availability or {},
        rating=new_property.rating,
        total_reviews=new_property.total_reviews,
        created_at=new_property.created_at,
        updated_at=new_property.updated_at
    )

@router.put("/{property_id}", response_model=PropertyResponse)
async def update_property(
    property_id: int,
    property_data: PropertyUpdate,
    owner_id: Optional[int] = Query(3, description="Owner ID for development"),
    db: Session = Depends(get_db)
    # Temporarily removed authentication for development
    # current_owner: User = Depends(get_current_owner)
):
    """Update a property (DEV: no auth required)"""
    property = db.query(Property).filter(
        and_(
            Property.id == property_id,
            Property.owner_id == owner_id
        )
    ).first()
    
    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found or you don't have permission to update it"
        )
    
    # Update fields if provided
    update_data = property_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(property, field, value)
    
    db.commit()
    db.refresh(property)
    
    return PropertyResponse(
        id=property.id,
        owner_id=property.owner_id,
        name=property.name,
        type=property.type,
        location=property.location,
        description=property.description,
        price=property.price,
        bedrooms=property.bedrooms,
        bathrooms=property.bathrooms,
        max_guests=property.max_guests,
        photos=property.photos or [],
        amenities=property.amenities or [],
        availability=property.availability or {},
        rating=property.rating,
        total_reviews=property.total_reviews,
        created_at=property.created_at,
        updated_at=property.updated_at
    )

@router.delete("/{property_id}")
async def delete_property(
    property_id: int,
    db: Session = Depends(get_db),
    current_owner: User = Depends(get_current_owner)
):
    """Delete a property (owners only)"""
    property = db.query(Property).filter(
        and_(
            Property.id == property_id,
            Property.owner_id == current_owner.id
        )
    ).first()
    
    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found or you don't have permission to delete it"
        )
    
    db.delete(property)
    db.commit()
    
    return {"message": "Property deleted successfully"}
