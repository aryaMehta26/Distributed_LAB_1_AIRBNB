from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Optional
from app.database import get_db
from app.models.favorite import Favorite
from app.models.property import Property
from app.models.user import User
from app.schemas.favorite import FavoriteResponse
from app.utils.auth import get_current_traveler

router = APIRouter(prefix="/api/favorites", tags=["Favorites"])

@router.get("/", response_model=List[FavoriteResponse])
async def get_favorites(
    user_id: Optional[int] = Query(1, description="User ID to get favorites for (DEV only)"),
    db: Session = Depends(get_db)
    # Temporarily removed authentication for development
    # current_traveler: User = Depends(get_current_traveler)
):
    """Get all favorite properties for specified user (DEV: no auth required)"""
    # For development, we use user_id query parameter
    # In production, this would come from the authenticated user's JWT token
    favorites = db.query(Favorite).filter(
        Favorite.traveler_id == user_id
    ).all()
    
    result = []
    for fav in favorites:
        property = fav.property
        if property:
            result.append(FavoriteResponse(
                id=fav.id,
                traveler_id=fav.traveler_id,
                property_id=fav.property_id,
                created_at=fav.created_at,
                property={
                    "id": property.id,
                    "name": property.name,
                    "type": property.type,
                    "location": property.location,
                    "price": property.price,
                    "photos": property.photos or [],
                    "rating": property.rating,
                    "bedrooms": property.bedrooms,
                    "bathrooms": property.bathrooms,
                    "max_guests": property.max_guests
                }
            ))
    
    return result

@router.post("/{property_id}", response_model=FavoriteResponse)
async def add_favorite(
    property_id: int,
    user_id: Optional[int] = Query(1, description="User ID to add favorite for (DEV only)"),
    db: Session = Depends(get_db)
    # Temporarily removed authentication for development
    # current_traveler: User = Depends(get_current_traveler)
):
    """Add a property to favorites (DEV: no auth required)"""
    # Use user_id from query parameter for development
    traveler_id = user_id
    
    # Check if property exists
    property = db.query(Property).filter(Property.id == property_id).first()
    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    
    # Check if already favorited
    existing_favorite = db.query(Favorite).filter(
        and_(
            Favorite.traveler_id == traveler_id,
            Favorite.property_id == property_id
        )
    ).first()
    
    if existing_favorite:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Property already in favorites"
        )
    
    # Create new favorite
    new_favorite = Favorite(
        traveler_id=traveler_id,
        property_id=property_id
    )
    
    db.add(new_favorite)
    db.commit()
    db.refresh(new_favorite)
    
    return FavoriteResponse(
        id=new_favorite.id,
        traveler_id=new_favorite.traveler_id,
        property_id=new_favorite.property_id,
        created_at=new_favorite.created_at,
        property={
            "id": property.id,
            "name": property.name,
            "type": property.type,
            "location": property.location,
            "price": property.price,
            "photos": property.photos or [],
            "rating": property.rating,
            "bedrooms": property.bedrooms,
            "bathrooms": property.bathrooms,
            "max_guests": property.max_guests
        }
    )

@router.delete("/{property_id}")
async def remove_favorite(
    property_id: int,
    user_id: Optional[int] = Query(1, description="User ID to remove favorite for (DEV only)"),
    db: Session = Depends(get_db)
    # Temporarily removed authentication for development
    # current_traveler: User = Depends(get_current_traveler)
):
    """Remove a property from favorites (DEV: no auth required)"""
    # Use user_id from query parameter for development
    traveler_id = user_id
    
    favorite = db.query(Favorite).filter(
        and_(
            Favorite.traveler_id == traveler_id,
            Favorite.property_id == property_id
        )
    ).first()
    
    if not favorite:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Favorite not found"
        )
    
    db.delete(favorite)
    db.commit()
    
    return {"message": "Property removed from favorites"}
