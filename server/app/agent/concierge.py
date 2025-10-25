from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime
import json

router = APIRouter(prefix="/agent", tags=["AI Concierge"])

class ConciergeRequest(BaseModel):
    destination: str
    start_date: str
    end_date: str
    interests: List[str]
    budget: Optional[str] = None
    dietary_restrictions: Optional[List[str]] = None
    special_requests: Optional[str] = None

class ItineraryItem(BaseModel):
    time: str
    activity: str
    location: str
    description: str
    estimated_cost: Optional[str] = None

class Restaurant(BaseModel):
    name: str
    cuisine: str
    price_range: str
    location: str
    recommended_dishes: List[str]
    reservation_needed: bool

class PackingItem(BaseModel):
    category: str
    items: List[str]

class ConciergeResponse(BaseModel):
    destination: str
    dates: Dict[str, str]
    itinerary: List[Dict[str, List[ItineraryItem]]]
    restaurants: List[Restaurant]
    packing_list: List[PackingItem]
    local_tips: List[str]
    weather_forecast: str
    estimated_total_cost: str

@router.post("/concierge", response_model=ConciergeResponse)
async def ai_concierge(request: ConciergeRequest):
    """
    AI-powered travel concierge service.
    This is a mock implementation that returns structured travel recommendations.
    In production, this would integrate with OpenAI or another LLM.
    """
    
    try:
        # Mock response - In production, this would call OpenAI API
        # For now, we'll return a structured mock response based on the destination
        
        # Create mock itinerary
        itinerary = []
        
        # Day 1
        day1_items = [
            ItineraryItem(
                time="9:00 AM",
                activity="Airport Transfer & Hotel Check-in",
                location=f"{request.destination} International Airport",
                description="Arrive at the airport and transfer to your hotel. Early check-in arranged.",
                estimated_cost="$50"
            ),
            ItineraryItem(
                time="12:00 PM",
                activity="Welcome Lunch",
                location="Local Market District",
                description=f"Explore the local food market and try authentic {request.destination} cuisine",
                estimated_cost="$25"
            ),
            ItineraryItem(
                time="3:00 PM",
                activity="City Walking Tour",
                location="Historic Downtown",
                description="Guided walking tour of the historic district with local guide",
                estimated_cost="$40"
            ),
            ItineraryItem(
                time="7:00 PM",
                activity="Sunset Dinner",
                location="Rooftop Restaurant",
                description="Enjoy dinner with panoramic city views",
                estimated_cost="$60"
            )
        ]
        
        # Day 2
        day2_items = [
            ItineraryItem(
                time="8:00 AM",
                activity="Breakfast",
                location="Hotel or Local Café",
                description="Start your day with a hearty breakfast",
                estimated_cost="$20"
            ),
            ItineraryItem(
                time="10:00 AM",
                activity="Cultural Site Visit",
                location=f"{request.destination} Museum",
                description="Explore the main museum and cultural exhibits",
                estimated_cost="$25"
            ),
            ItineraryItem(
                time="2:00 PM",
                activity="Adventure Activity",
                location="Based on interests",
                description=f"Activity tailored to your interests: {', '.join(request.interests[:2])}",
                estimated_cost="$80"
            ),
            ItineraryItem(
                time="6:00 PM",
                activity="Local Experience",
                location="Traditional Quarter",
                description="Immerse yourself in local culture and traditions",
                estimated_cost="$45"
            )
        ]
        
        itinerary = [
            {"Day 1": [item.dict() for item in day1_items]},
            {"Day 2": [item.dict() for item in day2_items]}
        ]
        
        # Mock restaurants
        restaurants = [
            Restaurant(
                name=f"The {request.destination} Kitchen",
                cuisine="Local Traditional",
                price_range="$$",
                location="Downtown District",
                recommended_dishes=["Signature Local Dish", "Chef's Special", "Seasonal Vegetables"],
                reservation_needed=True
            ),
            Restaurant(
                name="Street Food Paradise",
                cuisine="Street Food",
                price_range="$",
                location="Night Market",
                recommended_dishes=["Grilled Skewers", "Local Noodles", "Fresh Fruit"],
                reservation_needed=False
            ),
            Restaurant(
                name="Garden Terrace",
                cuisine="International Fusion",
                price_range="$$$",
                location="Hotel District",
                recommended_dishes=["Tasting Menu", "Wine Pairing", "Dessert Platter"],
                reservation_needed=True
            )
        ]
        
        # Mock packing list
        packing_list = [
            PackingItem(
                category="Clothing",
                items=["Comfortable walking shoes", "Light jacket", "Casual outfits", "Swimwear", "Sun hat"]
            ),
            PackingItem(
                category="Essentials",
                items=["Passport", "Travel insurance", "Medications", "Phone charger", "Power adapter"]
            ),
            PackingItem(
                category="Toiletries",
                items=["Sunscreen SPF 50+", "Insect repellent", "Hand sanitizer", "Personal hygiene items"]
            ),
            PackingItem(
                category="Accessories",
                items=["Camera", "Reusable water bottle", "Day backpack", "Sunglasses", "Travel guide"]
            )
        ]
        
        # Mock local tips
        local_tips = [
            f"Best time to visit tourist attractions in {request.destination} is early morning to avoid crowds",
            "Download offline maps before exploring the city",
            "Learn a few basic local phrases - locals appreciate the effort",
            "Keep small bills for tipping and street vendors",
            "Try the local transportation app for easy city navigation",
            "Book restaurants in advance, especially for dinner",
            "Respect local customs and dress codes at religious sites"
        ]
        
        # Create response
        response = ConciergeResponse(
            destination=request.destination,
            dates={
                "start": request.start_date,
                "end": request.end_date
            },
            itinerary=itinerary,
            restaurants=[r.dict() for r in restaurants],
            packing_list=[p.dict() for p in packing_list],
            local_tips=local_tips,
            weather_forecast=f"Expect pleasant weather in {request.destination}. Average temperature 75°F (24°C) with occasional afternoon showers.",
            estimated_total_cost="$800 - $1200 per person (excluding accommodation)"
        )
        
        return response
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate travel recommendations: {str(e)}"
        )

@router.post("/concierge/chat")
async def concierge_chat(
    message: str,
    context: Optional[Dict[str, Any]] = None
):
    """
    Chat-based AI concierge for answering travel questions.
    This is a mock implementation.
    """
    
    # Mock response
    responses = {
        "restaurant": "Based on your preferences, I recommend trying the local seafood restaurant 'Ocean's Bounty' near the harbor. They're known for their fresh catch of the day and have excellent vegetarian options too.",
        "activity": "For adventure seekers, I suggest the morning hiking trail to the viewpoint, followed by zip-lining in the afternoon. Both activities offer stunning views and can be booked through your hotel concierge.",
        "transport": "The most convenient way to get around is using the local ride-sharing app or the hop-on-hop-off tourist bus. Taxis are reliable but make sure they use the meter.",
        "default": "I'm here to help with your travel planning! Feel free to ask about restaurants, activities, transportation, accommodation, or any other travel-related questions."
    }
    
    # Simple keyword matching for mock response
    message_lower = message.lower()
    if "restaurant" in message_lower or "food" in message_lower or "eat" in message_lower:
        response_text = responses["restaurant"]
    elif "activity" in message_lower or "do" in message_lower or "fun" in message_lower:
        response_text = responses["activity"]
    elif "transport" in message_lower or "taxi" in message_lower or "get around" in message_lower:
        response_text = responses["transport"]
    else:
        response_text = responses["default"]
    
    return {
        "response": response_text,
        "suggestions": [
            "What are the best restaurants nearby?",
            "What activities do you recommend?",
            "How do I get to the airport?",
            "What should I pack for the weather?"
        ]
    }
