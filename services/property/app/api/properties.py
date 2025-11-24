"""
Property API endpoints with MongoDB
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query, Request
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from typing import List, Optional
from datetime import date
import re
from app.database import get_db
from app.models.property import PROPERTY_COLLECTION, property_to_dict, create_property_document, update_property_document
from app.models.user import USER_COLLECTION, user_to_dict
from app.schemas.property import PropertyCreate, PropertyUpdate, PropertyResponse
from app.utils.auth import get_current_user, get_current_owner

router = APIRouter(prefix="/api/properties", tags=["Properties"])

@router.get("", response_model=List[PropertyResponse])
async def list_properties(
    owner_id: Optional[str] = Query(None),
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """List properties, optionally filtered by owner_id"""
    query = {}
    if owner_id:
        try:
            query["owner_id"] = ObjectId(owner_id)
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid owner_id format"
            )
    
    # Find properties
    cursor = db[PROPERTY_COLLECTION].find(query).sort("created_at", -1)
    properties = await cursor.to_list(length=None)
    
    # Convert to response format
    result = []
    for prop_doc in properties:
        prop_dict = property_to_dict(prop_doc)
        result.append(PropertyResponse(**prop_dict))
    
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
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """Search properties with filters"""
    # Build MongoDB query
    query = {}
    
    # Location filter (case-insensitive regex)
    if location:
        query["location"] = {"$regex": location, "$options": "i"}
    
    # Guests filter
    if guests:
        query["max_guests"] = {"$gte": guests}
    
    # Price range filter
    if min_price is not None or max_price is not None:
        price_query = {}
        if min_price is not None:
            price_query["$gte"] = min_price
        if max_price is not None:
            price_query["$lte"] = max_price
        query["price"] = price_query
    
    # Property type filter
    if property_type:
        query["type"] = property_type
    
    # TODO: Add availability filtering based on start and end dates
    # This would require checking bookings collection for overlapping dates
    
    # Get total count
    total = await db[PROPERTY_COLLECTION].count_documents(query)
    
    # Apply pagination
    skip = (page - 1) * pageSize
    cursor = db[PROPERTY_COLLECTION].find(query).skip(skip).limit(pageSize)
    properties = await cursor.to_list(length=pageSize)
    
    # Convert to response format
    items = []
    for prop_doc in properties:
        prop_dict = property_to_dict(prop_doc)
        images = prop_dict.get("photos", []) or []
        cover_image = images[0] if images else None

        items.append({
            "id": prop_dict["id"],
            "name": prop_dict["name"],
            "location": prop_dict["location"],
            "price": prop_dict["price"],
            "type": prop_dict.get("type", "Entire home"),
            "photos": images,
            "image": cover_image or "https://picsum.photos/seed/default/800/400",
            "bedrooms": prop_dict["bedrooms"],
            "bathrooms": prop_dict["bathrooms"],
            "rating": prop_dict["rating"],
            "total_reviews": prop_dict["total_reviews"]
        })
    
    return {
        "items": items,
        "total": total
    }

@router.get("/{property_id}", response_model=PropertyResponse)
async def get_property(
    property_id: str,
    request: Request,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """Get a specific property by ID"""
    from app.utils.auth import verify_token
    from app.models.user import USER_COLLECTION, user_to_dict
    
    current_user = None
    # Try to get user if token is provided (optional)
    try:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
            payload = verify_token(token)
            if payload:
                user_id = ObjectId(payload.get("sub"))
                user_doc = await db[USER_COLLECTION].find_one({"_id": user_id})
                if user_doc:
                    current_user = user_to_dict(user_doc)
    except:
        pass  # No user, that's fine
    try:
        prop_id = ObjectId(property_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid property ID"
        )
    
    property_doc = await db[PROPERTY_COLLECTION].find_one({"_id": prop_id})
    
    if not property_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )
    
    prop_dict = property_to_dict(property_doc)
    
    # Get owner information
    owner_id = property_doc.get("owner_id")
    owner_doc = None
    if owner_id:
        owner_doc = await db[USER_COLLECTION].find_one({"_id": owner_id})
    
    # Check if favorited (if user is logged in)
    is_favorite = False
    if current_user:
        favorite = await db["favorites"].find_one({
            "traveler_id": ObjectId(current_user["id"]),
            "property_id": prop_id
        })
        is_favorite = favorite is not None
    
    response = PropertyResponse(
        id=prop_dict["id"],
        owner_id=prop_dict["owner_id"],
        name=prop_dict["name"],
        type=prop_dict["type"],
        location=prop_dict["location"],
        description=prop_dict["description"],
        price=prop_dict["price"],
        bedrooms=prop_dict["bedrooms"],
        bathrooms=prop_dict["bathrooms"],
        max_guests=prop_dict["max_guests"],
        photos=prop_dict["photos"],
        amenities=prop_dict["amenities"],
        availability=prop_dict["availability"],
        rating=prop_dict["rating"],
        total_reviews=prop_dict["total_reviews"],
        created_at=prop_dict["created_at"],
        updated_at=prop_dict["updated_at"],
        owner=user_to_dict(owner_doc) if owner_doc else None,
        is_favorite=is_favorite
    )
    
    return response

@router.post("/", response_model=PropertyResponse)
async def create_property(
    property_data: PropertyCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_owner: dict = Depends(get_current_owner)
):
    """Create a new property (owners only)"""
    property_doc = create_property_document({
        "owner_id": current_owner["id"],
        "name": property_data.name,
        "type": property_data.type,
        "location": property_data.location,
        "description": property_data.description,
        "price": property_data.price,
        "bedrooms": property_data.bedrooms,
        "bathrooms": property_data.bathrooms,
        "max_guests": property_data.max_guests,
        "photos": property_data.photos or [],
        "amenities": property_data.amenities or [],
        "availability": property_data.availability or {}
    })
    
    result = await db[PROPERTY_COLLECTION].insert_one(property_doc)
    property_doc["_id"] = result.inserted_id
    
    prop_dict = property_to_dict(property_doc)
    return PropertyResponse(**prop_dict)

@router.put("/{property_id}", response_model=PropertyResponse)
async def update_property(
    property_id: str,
    property_data: PropertyUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_owner: dict = Depends(get_current_owner)
):
    """Update a property (owners only)"""
    try:
        prop_id = ObjectId(property_id)
        owner_id = ObjectId(current_owner["id"])
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid ID format"
        )
    
    # Find property and verify ownership
    property_doc = await db[PROPERTY_COLLECTION].find_one({
        "_id": prop_id,
        "owner_id": owner_id
    })
    
    if not property_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found or you don't have permission to update it"
        )
    
    # Update fields
    update_data = property_data.dict(exclude_unset=True)
    updated_doc = update_property_document(property_doc, update_data)
    
    # Update in MongoDB
    await db[PROPERTY_COLLECTION].update_one(
        {"_id": prop_id},
        {"$set": updated_doc}
    )
    
    # Fetch updated property
    updated_property = await db[PROPERTY_COLLECTION].find_one({"_id": prop_id})
    prop_dict = property_to_dict(updated_property)
    
    return PropertyResponse(**prop_dict)

@router.delete("/{property_id}")
async def delete_property(
    property_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_owner: dict = Depends(get_current_owner)
):
    """Delete a property (owners only)"""
    try:
        prop_id = ObjectId(property_id)
        owner_id = ObjectId(current_owner["id"])
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid ID format"
        )
    
    # Find and delete property (verify ownership)
    result = await db[PROPERTY_COLLECTION].delete_one({
        "_id": prop_id,
        "owner_id": owner_id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found or you don't have permission to delete it"
        )
    
    # Also delete related favorites
    await db["favorites"].delete_many({"property_id": prop_id})
    
    return {"message": "Property deleted successfully"}
