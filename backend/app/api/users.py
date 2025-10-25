from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import json
from app.database import get_db
from app.models.user import User, UserRole
from app.schemas.user import UserProfile, UserUpdate
from app.utils.auth import get_current_user, get_current_traveler, get_current_owner

router = APIRouter(tags=["Users"])

@router.get("/api/traveler/profile", response_model=UserProfile)
async def get_traveler_profile(
    current_traveler: User = Depends(get_current_traveler),
    db: Session = Depends(get_db)
):
    """Get traveler profile"""
    languages = []
    if current_traveler.languages:
        try:
            languages = json.loads(current_traveler.languages)
        except:
            languages = []
    
    return UserProfile(
        id=current_traveler.id,
        email=current_traveler.email,
        name=current_traveler.name,
        role=current_traveler.role,
        phone=current_traveler.phone,
        about=current_traveler.about,
        city=current_traveler.city,
        state=current_traveler.state,
        country=current_traveler.country,
        languages=languages,
        gender=current_traveler.gender,
        avatar_url=current_traveler.avatar_url,
        created_at=current_traveler.created_at
    )

@router.put("/api/traveler/profile", response_model=UserProfile)
async def update_traveler_profile(
    profile_data: UserUpdate,
    current_traveler: User = Depends(get_current_traveler),
    db: Session = Depends(get_db)
):
    """Update traveler profile"""
    # Update fields if provided
    update_data = profile_data.dict(exclude_unset=True)
    
    # Handle languages separately (convert list to JSON string)
    if 'languages' in update_data and update_data['languages'] is not None:
        current_traveler.languages = json.dumps(update_data['languages'])
        del update_data['languages']
    
    # Update other fields
    for field, value in update_data.items():
        setattr(current_traveler, field, value)
    
    db.commit()
    db.refresh(current_traveler)
    
    # Parse languages back to list for response
    languages = []
    if current_traveler.languages:
        try:
            languages = json.loads(current_traveler.languages)
        except:
            languages = []
    
    return UserProfile(
        id=current_traveler.id,
        email=current_traveler.email,
        name=current_traveler.name,
        role=current_traveler.role,
        phone=current_traveler.phone,
        about=current_traveler.about,
        city=current_traveler.city,
        state=current_traveler.state,
        country=current_traveler.country,
        languages=languages,
        gender=current_traveler.gender,
        avatar_url=current_traveler.avatar_url,
        created_at=current_traveler.created_at
    )

@router.get("/api/owner/profile", response_model=UserProfile)
async def get_owner_profile(
    current_owner: User = Depends(get_current_owner),
    db: Session = Depends(get_db)
):
    """Get owner profile"""
    languages = []
    if current_owner.languages:
        try:
            languages = json.loads(current_owner.languages)
        except:
            languages = []
    
    return UserProfile(
        id=current_owner.id,
        email=current_owner.email,
        name=current_owner.name,
        role=current_owner.role,
        phone=current_owner.phone,
        about=current_owner.about,
        city=current_owner.city,
        state=current_owner.state,
        country=current_owner.country,
        languages=languages,
        gender=current_owner.gender,
        avatar_url=current_owner.avatar_url,
        created_at=current_owner.created_at
    )

@router.put("/api/owner/profile", response_model=UserProfile)
async def update_owner_profile(
    profile_data: UserUpdate,
    current_owner: User = Depends(get_current_owner),
    db: Session = Depends(get_db)
):
    """Update owner profile"""
    # Update fields if provided
    update_data = profile_data.dict(exclude_unset=True)
    
    # Handle languages separately (convert list to JSON string)
    if 'languages' in update_data and update_data['languages'] is not None:
        current_owner.languages = json.dumps(update_data['languages'])
        del update_data['languages']
    
    # Update other fields
    for field, value in update_data.items():
        setattr(current_owner, field, value)
    
    db.commit()
    db.refresh(current_owner)
    
    # Parse languages back to list for response
    languages = []
    if current_owner.languages:
        try:
            languages = json.loads(current_owner.languages)
        except:
            languages = []
    
    return UserProfile(
        id=current_owner.id,
        email=current_owner.email,
        name=current_owner.name,
        role=current_owner.role,
        phone=current_owner.phone,
        about=current_owner.about,
        city=current_owner.city,
        state=current_owner.state,
        country=current_owner.country,
        languages=languages,
        gender=current_owner.gender,
        avatar_url=current_owner.avatar_url,
        created_at=current_owner.created_at
    )
