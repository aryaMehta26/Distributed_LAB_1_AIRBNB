"""
Favorites API endpoints with MongoDB
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from typing import List, Optional
from app.database import get_db
from app.models.favorite import FAVORITE_COLLECTION, favorite_to_dict, create_favorite_document
from app.models.property import PROPERTY_COLLECTION, property_to_dict
from app.schemas.favorite import FavoriteResponse
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/favorites", tags=["Favorites"])

@router.get("", response_model=List[FavoriteResponse])
async def get_favorites(
    user_id: Optional[str] = Query(None),
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all favorites for current user or specified user_id (Authentication required)"""
    # Use provided user_id or current user's id
    if user_id:
        try:
            traveler_id = ObjectId(user_id)
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid user ID"
            )
        # Verify user can only access their own favorites
        if str(traveler_id) != current_user["id"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot access other users' favorites"
            )
    else:
        traveler_id = ObjectId(current_user["id"])
    
    # Find all favorites for this traveler
    cursor = db[FAVORITE_COLLECTION].find({"traveler_id": traveler_id})
    favorites = await cursor.to_list(length=None)
    
    # Enrich with property details
    result = []
    for fav_doc in favorites:
        property_id = fav_doc.get("property_id")
        property_doc = await db[PROPERTY_COLLECTION].find_one({"_id": property_id})
        
        if property_doc:
            prop_dict = property_to_dict(property_doc)
            fav_dict = favorite_to_dict(fav_doc)
            result.append(FavoriteResponse(
                id=fav_dict["id"],
                property_id=fav_dict["property_id"],
                traveler_id=fav_dict["traveler_id"],
                created_at=fav_dict["created_at"],
                property=prop_dict
            ))
    
    return result

@router.post("/{property_id}")
async def add_favorite(
    property_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Add a property to favorites (Authentication required)"""
    try:
        prop_id = ObjectId(property_id)
        traveler_id = ObjectId(current_user["id"])
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid property ID"
        )
    
    # Check if property exists
    property_doc = await db[PROPERTY_COLLECTION].find_one({"_id": prop_id})
    if not property_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    
    # Check if already favorited
    existing = await db[FAVORITE_COLLECTION].find_one({
        "traveler_id": traveler_id,
        "property_id": prop_id
    })
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Property is already in favorites"
        )
    
    # Create favorite
    favorite_doc = create_favorite_document({
        "traveler_id": traveler_id,
        "property_id": prop_id
    })
    
    await db[FAVORITE_COLLECTION].insert_one(favorite_doc)
    
    return {"message": "Property added to favorites"}

@router.delete("/{property_id}")
async def remove_favorite(
    property_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Remove a property from favorites"""
    try:
        prop_id = ObjectId(property_id)
        traveler_id = ObjectId(current_user["id"])
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid property ID"
        )
    
    # Delete favorite
    result = await db[FAVORITE_COLLECTION].delete_one({
        "traveler_id": traveler_id,
        "property_id": prop_id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Favorite not found"
        )
    
    return {"message": "Property removed from favorites"}

