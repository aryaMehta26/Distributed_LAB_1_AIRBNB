#!/usr/bin/env python3
"""Quick script to restore test data"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from datetime import datetime, date, timedelta
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

MONGODB_URL = "mongodb://mongo:27017"
DB_NAME = "airbnb_db"

async def restore_data():
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client[DB_NAME]
    
    # Create users
    users = [
        {
            "email": "john.traveler@example.com",
            "name": "John Traveler",
            "role": "TRAVELER",
            "password_hash": pwd_context.hash("password123"),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "email": "jane.explorer@example.com",
            "name": "Jane Explorer",
            "role": "TRAVELER",
            "password_hash": pwd_context.hash("password123"),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "email": "alice.owner@example.com",
            "name": "Alice Owner",
            "role": "OWNER",
            "password_hash": pwd_context.hash("password123"),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "email": "bob.host@example.com",
            "name": "Bob Host",
            "role": "OWNER",
            "password_hash": pwd_context.hash("password123"),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
    ]
    
    user_results = await db.users.insert_many(users)
    traveler1_id = user_results.inserted_ids[0]
    traveler2_id = user_results.inserted_ids[1]
    owner1_id = user_results.inserted_ids[2]
    owner2_id = user_results.inserted_ids[3]
    
    # Create properties
    properties = [
        {
            "owner_id": owner1_id,
            "name": "Luxury Downtown Apartment",
            "type": "Apartment",
            "location": "San Francisco, CA",
            "description": "Beautiful 2-bedroom apartment in the heart of downtown",
            "photos": ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267"],
            "amenities": ["WiFi", "Kitchen", "Parking", "Air Conditioning"],
            "price": 250.00,
            "bedrooms": 2,
            "bathrooms": 2,
            "max_guests": 4,
            "rating": 4.8,
            "total_reviews": 127,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "owner_id": owner1_id,
            "name": "Cozy Beach House",
            "type": "House",
            "location": "Malibu, CA",
            "description": "Charming beach house with ocean access",
            "photos": ["https://images.unsplash.com/photo-1499793983690-e29da59ef1c2"],
            "amenities": ["WiFi", "Kitchen", "Beach Access"],
            "price": 450.00,
            "bedrooms": 3,
            "bathrooms": 2,
            "max_guests": 6,
            "rating": 4.9,
            "total_reviews": 89,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "owner_id": owner2_id,
            "name": "Modern Studio",
            "type": "Studio",
            "location": "Miami, FL",
            "description": "Trendy studio apartment",
            "photos": ["https://images.unsplash.com/photo-1502672023488-70e25813eb80"],
            "amenities": ["WiFi", "Kitchen"],
            "price": 120.00,
            "bedrooms": 1,
            "bathrooms": 1,
            "max_guests": 2,
            "rating": 4.6,
            "total_reviews": 203,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
    ]
    
    prop_results = await db.properties.insert_many(properties)
    prop1_id = prop_results.inserted_ids[0]
    prop2_id = prop_results.inserted_ids[1]
    prop3_id = prop_results.inserted_ids[2]
    
    # Create bookings
    bookings = [
        {
            "property_id": prop1_id,
            "traveler_id": traveler1_id,
            "start_date": datetime.combine(date.today() + timedelta(days=7), datetime.min.time()),
            "end_date": datetime.combine(date.today() + timedelta(days=10), datetime.min.time()),
            "guests": 2,
            "total_price": 750.00,
            "status": "PENDING",
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "property_id": prop3_id,
            "traveler_id": traveler2_id,
            "start_date": datetime.combine(date.today() + timedelta(days=14), datetime.min.time()),
            "end_date": datetime.combine(date.today() + timedelta(days=17), datetime.min.time()),
            "guests": 1,
            "total_price": 360.00,
            "status": "ACCEPTED",
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
    ]
    
    await db.bookings.insert_many(bookings)
    
    print("✅ Test data restored!")
    print(f"   Users: {len(users)}")
    print(f"   Properties: {len(properties)}")
    print(f"   Bookings: {len(bookings)}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(restore_data())

