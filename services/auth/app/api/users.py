"""
User profile API endpoints with MongoDB
"""
from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from app.database import get_db
from app.models.user import USER_COLLECTION, user_to_dict, update_user_document
from app.schemas.user import UserProfile, UserUpdate
from app.utils.auth import get_current_user, get_current_traveler, get_current_owner

router = APIRouter(tags=["Users"])

@router.get("/api/traveler/profile", response_model=UserProfile)
async def get_traveler_profile(
    current_traveler: dict = Depends(get_current_traveler),
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """Get traveler profile"""
    # User data is already in current_traveler dict from auth
    return UserProfile(**current_traveler)

@router.put("/api/traveler/profile", response_model=UserProfile)
async def update_traveler_profile(
    profile_data: UserUpdate,
    current_traveler: dict = Depends(get_current_traveler),
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """Update traveler profile"""
    user_id = ObjectId(current_traveler["id"])
    
    # Get current user document
    user_doc = await db[USER_COLLECTION].find_one({"_id": user_id})
    if not user_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Prepare update data
    update_data = profile_data.dict(exclude_unset=True)
    
    # Update user document
    updated_doc = update_user_document(user_doc, update_data)
    
    # Update in MongoDB
    await db[USER_COLLECTION].update_one(
        {"_id": user_id},
        {"$set": updated_doc}
    )
    
    # Fetch updated user
    updated_user = await db[USER_COLLECTION].find_one({"_id": user_id})
    return UserProfile(**user_to_dict(updated_user))

@router.get("/api/owner/profile", response_model=UserProfile)
async def get_owner_profile(
    current_owner: dict = Depends(get_current_owner),
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """Get owner profile"""
    # User data is already in current_owner dict from auth
    return UserProfile(**current_owner)

@router.put("/api/owner/profile", response_model=UserProfile)
async def update_owner_profile(
    profile_data: UserUpdate,
    current_owner: dict = Depends(get_current_owner),
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """Update owner profile"""
    user_id = ObjectId(current_owner["id"])
    
    # Get current user document
    user_doc = await db[USER_COLLECTION].find_one({"_id": user_id})
    if not user_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Prepare update data
    update_data = profile_data.dict(exclude_unset=True)
    
    # Update user document
    updated_doc = update_user_document(user_doc, update_data)
    
    # Update in MongoDB
    await db[USER_COLLECTION].update_one(
        {"_id": user_id},
        {"$set": updated_doc}
    )
    
    # Fetch updated user
    updated_user = await db[USER_COLLECTION].find_one({"_id": user_id})
    return UserProfile(**user_to_dict(updated_user))
