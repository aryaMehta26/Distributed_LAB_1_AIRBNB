"""
Authentication API endpoints with MongoDB
"""
from fastapi import APIRouter, Depends, HTTPException, status, Response
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from app.database import get_db
from app.models.user import USER_COLLECTION, create_user_document, user_to_dict
from app.schemas.user import UserCreate, UserLogin, UserResponse
from app.schemas.auth import Token
from app.utils.auth import verify_password, get_password_hash, create_access_token, get_current_user
from app.config import settings

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/signup", response_model=Token)
async def signup(user_data: UserCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    """Register a new user"""
    # Check if user already exists
    existing_user = await db[USER_COLLECTION].find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    hashed_password = get_password_hash(user_data.password)
    user_doc = create_user_document({
        "email": user_data.email,
        "name": user_data.name,
        "role": user_data.role,
        "password_hash": hashed_password,
        # Optional profile fields captured during signup
        "phone": user_data.phone,
        "about": user_data.about,
        "city": user_data.city,
        "state": user_data.state,
        "country": user_data.country,
        "languages": user_data.languages or [],
        "gender": user_data.gender,
        "avatar_url": None,
    })
    
    # Insert user into MongoDB
    result = await db[USER_COLLECTION].insert_one(user_doc)
    user_doc["_id"] = result.inserted_id
    
    # Create access token
    access_token = create_access_token(
        data={"sub": str(user_doc["_id"]), "email": user_doc["email"], "role": user_doc["role"]}
    )
    
    user_dict = user_to_dict(user_doc)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user_dict["id"],
            "email": user_dict["email"],
            "name": user_dict["name"],
            "role": user_dict["role"],
            "avatar_url": user_dict.get("avatar_url")
        }
    }

@router.post("/login", response_model=Token)
async def login(user_credentials: UserLogin, response: Response, db: AsyncIOMotorDatabase = Depends(get_db)):
    """Login user and return access token"""
    # Find user by email
    user_doc = await db[USER_COLLECTION].find_one({"email": user_credentials.email})
    
    if not user_doc or not verify_password(user_credentials.password, user_doc.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Create access token
    access_token = create_access_token(
        data={"sub": str(user_doc["_id"]), "email": user_doc["email"], "role": user_doc["role"]}
    )
    
    # Store session in MongoDB (as per requirements)
    from datetime import datetime, timedelta
    session_data = {
        "user_id": user_doc["_id"],
        "token": access_token,
        "created_at": datetime.utcnow(),
        "expires_at": datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    }
    await db["sessions"].insert_one(session_data)
    
    # Set cookie for session management (optional, frontend can use localStorage too)
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=True,
        samesite="lax",
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )
    
    user_dict = user_to_dict(user_doc)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user_dict["id"],
            "email": user_dict["email"],
            "name": user_dict["name"],
            "role": user_dict["role"],
            "avatar_url": user_dict.get("avatar_url")
        }
    }

@router.post("/logout")
async def logout(response: Response, current_user: dict = Depends(get_current_user), db: AsyncIOMotorDatabase = Depends(get_db)):
    """Logout user by clearing the session cookie and removing session from MongoDB"""
    # Remove session from MongoDB
    await db["sessions"].delete_many({"user_id": ObjectId(current_user["id"])})
    
    # Clear cookie
    response.delete_cookie("access_token")
    return {"message": "Successfully logged out"}

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    """Get current user information"""
    return current_user
