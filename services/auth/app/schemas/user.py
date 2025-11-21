from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from app.models.user import UserRole

class UserBase(BaseModel):
    email: EmailStr
    name: str
    role: UserRole

class UserCreate(UserBase):
    password: str = Field(..., min_length=6)
    # Optional profile fields at signup (to persist languages)
    phone: Optional[str] = None
    about: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    languages: Optional[List[str]] = None
    gender: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    about: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    languages: Optional[List[str]] = None
    gender: Optional[str] = None
    avatar_url: Optional[str] = None

class UserProfile(UserBase):
    id: str  # MongoDB ObjectId as string
    phone: Optional[str] = None
    about: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    languages: Optional[List[str]] = None
    gender: Optional[str] = None
    avatar_url: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

class UserResponse(UserBase):
    id: str  # MongoDB ObjectId as string
    avatar_url: Optional[str] = None
    
    class Config:
        from_attributes = True
