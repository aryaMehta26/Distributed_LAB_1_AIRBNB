"""
Database initialization script
Run this script to create tables and add sample data
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from app.database import Base, engine
from app.models.user import User, UserRole
from app.models.property import Property
from app.models.booking import Booking, BookingStatus
from app.utils.auth import get_password_hash
from datetime import datetime, date, timedelta
import json

def init_database():
    """Initialize database with tables and sample data"""
    
    # Drop all tables and recreate (for development only!)
    print("Dropping existing tables...")
    Base.metadata.drop_all(bind=engine)
    
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    
    # Create a session
    db = Session(bind=engine)
    
    try:
        print("Adding sample users...")
        
        # Create sample travelers
        traveler1 = User(
            email="john.traveler@example.com",
            name="John Traveler",
            role=UserRole.TRAVELER,
            password_hash=get_password_hash("password123"),
            phone="+1234567890",
            city="New York",
            state="NY",
            country="USA",
            languages=json.dumps(["English", "Spanish"]),
            about="Love to travel and explore new places",
            gender="Male",
            avatar_url="/uploads/avatar1.jpg"
        )
        
        traveler2 = User(
            email="jane.explorer@example.com",
            name="Jane Explorer",
            role=UserRole.TRAVELER,
            password_hash=get_password_hash("password123"),
            phone="+0987654321",
            city="Los Angeles",
            state="CA",
            country="USA",
            languages=json.dumps(["English", "French"]),
            about="Adventure seeker and food enthusiast",
            gender="Female",
            avatar_url="/uploads/avatar2.jpg"
        )
        
        # Create sample owners
        owner1 = User(
            email="alice.owner@example.com",
            name="Alice Owner",
            role=UserRole.OWNER,
            password_hash=get_password_hash("password123"),
            phone="+1122334455",
            city="San Francisco",
            state="CA",
            country="USA",
            languages=json.dumps(["English", "Mandarin"]),
            about="Property owner with multiple listings",
            gender="Female",
            avatar_url="/uploads/avatar3.jpg"
        )
        
        owner2 = User(
            email="bob.host@example.com",
            name="Bob Host",
            role=UserRole.OWNER,
            password_hash=get_password_hash("password123"),
            phone="+5544332211",
            city="Miami",
            state="FL",
            country="USA",
            languages=json.dumps(["English", "Portuguese"]),
            about="Superhost with 5 years of experience",
            gender="Male",
            avatar_url="/uploads/avatar4.jpg"
        )
        
        db.add_all([traveler1, traveler2, owner1, owner2])
        db.commit()
        
        print("Adding sample properties...")
        
        # Create sample properties
        property1 = Property(
            owner_id=owner1.id,
            name="Luxury Downtown Apartment",
            type="Apartment",
            location="San Francisco, CA",
            description="Beautiful 2-bedroom apartment in the heart of downtown with stunning city views",
            photos=[
                "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267",
                "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688",
                "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2"
            ],
            amenities=["WiFi", "Kitchen", "Parking", "Air Conditioning", "Washer", "TV", "Gym", "Pool"],
            price=250.00,
            bedrooms=2,
            bathrooms=2,
            max_guests=4,
            rating=4.8,
            total_reviews=127,
            availability={}
        )
        
        property2 = Property(
            owner_id=owner1.id,
            name="Cozy Beach House",
            type="House",
            location="Malibu, CA",
            description="Charming beach house with direct ocean access and breathtaking sunset views",
            photos=[
                "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2",
                "https://images.unsplash.com/photo-1493809842364-78817add7ffb",
                "https://images.unsplash.com/photo-1527030280862-64139fba04ca"
            ],
            amenities=["WiFi", "Kitchen", "Beach Access", "BBQ", "Patio", "Fire Pit", "Surfboards"],
            price=450.00,
            bedrooms=3,
            bathrooms=2,
            max_guests=6,
            rating=4.9,
            total_reviews=89,
            availability={}
        )
        
        property3 = Property(
            owner_id=owner2.id,
            name="Modern Studio in Art District",
            type="Studio",
            location="Miami, FL",
            description="Trendy studio apartment in the vibrant art district, perfect for solo travelers",
            photos=[
                "https://images.unsplash.com/photo-1502672023488-70e25813eb80",
                "https://images.unsplash.com/photo-1536376072261-38c75010e6c9",
                "https://images.unsplash.com/photo-1558618666-fcd25c85cd64"
            ],
            amenities=["WiFi", "Kitchen", "Air Conditioning", "Workspace", "Coffee Machine"],
            price=120.00,
            bedrooms=1,
            bathrooms=1,
            max_guests=2,
            rating=4.6,
            total_reviews=203,
            availability={}
        )
        
        property4 = Property(
            owner_id=owner2.id,
            name="Penthouse with Rooftop Pool",
            type="Penthouse",
            location="Miami Beach, FL",
            description="Luxurious penthouse with private rooftop pool and 360-degree ocean views",
            photos=[
                "https://images.unsplash.com/photo-1512917774080-9991f1c4c750",
                "https://images.unsplash.com/photo-1613490493576-7fde63acd811",
                "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9"
            ],
            amenities=["WiFi", "Kitchen", "Private Pool", "Elevator", "Concierge", "Spa", "Home Theater", "Wine Cellar"],
            price=800.00,
            bedrooms=4,
            bathrooms=3,
            max_guests=8,
            rating=5.0,
            total_reviews=42,
            availability={}
        )
        
        property5 = Property(
            owner_id=owner1.id,
            name="Mountain Cabin Retreat",
            type="Cabin",
            location="Lake Tahoe, CA",
            description="Rustic cabin in the mountains with hiking trails and ski slopes nearby",
            photos=[
                "https://images.unsplash.com/photo-1518780664697-55e3ad937233",
                "https://images.unsplash.com/photo-1470770841072-f978cf4d019e",
                "https://images.unsplash.com/photo-1510798831971-661eb04b3739"
            ],
            amenities=["Fireplace", "Kitchen", "Hot Tub", "Hiking Trails", "Ski Storage", "Board Games"],
            price=300.00,
            bedrooms=3,
            bathrooms=2,
            max_guests=6,
            rating=4.7,
            total_reviews=156,
            availability={}
        )
        
        db.add_all([property1, property2, property3, property4, property5])
        db.commit()
        
        print("Adding sample bookings...")
        
        # Create sample bookings
        booking1 = Booking(
            property_id=property1.id,
            traveler_id=traveler1.id,
            start_date=date.today() + timedelta(days=7),
            end_date=date.today() + timedelta(days=10),
            guests=2,
            total_price=750.00,
            status=BookingStatus.PENDING
        )
        
        booking2 = Booking(
            property_id=property3.id,
            traveler_id=traveler2.id,
            start_date=date.today() + timedelta(days=14),
            end_date=date.today() + timedelta(days=17),
            guests=1,
            total_price=360.00,
            status=BookingStatus.ACCEPTED
        )
        
        booking3 = Booking(
            property_id=property2.id,
            traveler_id=traveler1.id,
            start_date=date.today() + timedelta(days=30),
            end_date=date.today() + timedelta(days=35),
            guests=4,
            total_price=2250.00,
            status=BookingStatus.PENDING
        )
        
        db.add_all([booking1, booking2, booking3])
        db.commit()
        
        print("Database initialized successfully!")
        print("\nSample Users:")
        print("  Travelers:")
        print("    - john.traveler@example.com / password123")
        print("    - jane.explorer@example.com / password123")
        print("  Owners:")
        print("    - alice.owner@example.com / password123")
        print("    - bob.host@example.com / password123")
        
    except Exception as e:
        print(f"Error initializing database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_database()
