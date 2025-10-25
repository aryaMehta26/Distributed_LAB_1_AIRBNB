from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import os
from dotenv import load_dotenv
import json

load_dotenv()

app = FastAPI(
    title="Airbnb AI Concierge", 
    version="1.0.0",
    description="AI-powered travel concierge service for Airbnb bookings"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class BookingContext(BaseModel):
    location: str
    startDate: str
    endDate: str
    partyType: str
    guests: int

class Preferences(BaseModel):
    budget: str
    interests: List[str]
    mobility: str
    dietary: List[str]

class ConciergeRequest(BaseModel):
    booking: BookingContext
    preferences: Preferences
    ask: Optional[str] = None

class Activity(BaseModel):
    title: str
    tags: List[str]
    duration: str
    price_tier: Optional[str] = None
    address: Optional[str] = None

class DayPlan(BaseModel):
    date: str
    morning: List[Activity]
    afternoon: List[Activity]
    evening: List[Activity]

class Restaurant(BaseModel):
    name: str
    dietary: List[str]
    priceTier: str
    address: str

class ConciergeResponse(BaseModel):
    itinerary: List[DayPlan]
    restaurants: List[Restaurant]
    packing: List[str]

@app.get("/")
async def root():
    return {"message": "Airbnb AI Concierge Service", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "ai-concierge"}

@app.post("/concierge", response_model=ConciergeResponse)
async def concierge_service(request: ConciergeRequest):
    """
    Generate personalized travel itinerary based on booking context and preferences
    """
    try:
        # Mock response for now - will be replaced with actual AI logic
        sample_response = {
            "itinerary": [
                {
                    "date": request.booking.startDate,
                    "morning": [
                        {
                            "title": "Local Market Visit",
                            "tags": ["cultural", "food"],
                            "duration": "2h",
                            "price_tier": "$",
                            "address": "123 Main St"
                        }
                    ],
                    "afternoon": [
                        {
                            "title": "City Walking Tour",
                            "tags": ["sightseeing", "outdoor"],
                            "duration": "3h",
                            "price_tier": "$$",
                            "address": "Tourist Center"
                        }
                    ],
                    "evening": [
                        {
                            "title": "Local Restaurant",
                            "tags": ["dining", "cultural"],
                            "duration": "2h",
                            "price_tier": "$$",
                            "address": "456 Food St"
                        }
                    ]
                }
            ],
            "restaurants": [
                {
                    "name": "Local Bistro",
                    "dietary": request.preferences.dietary,
                    "priceTier": request.preferences.budget,
                    "address": "789 Restaurant Ave"
                }
            ],
            "packing": [
                "comfortable walking shoes",
                "weather-appropriate clothing",
                "camera",
                "travel documents"
            ]
        }
        
        return ConciergeResponse(**sample_response)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating itinerary: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
