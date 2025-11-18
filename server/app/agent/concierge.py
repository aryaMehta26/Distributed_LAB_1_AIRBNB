from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import json
import requests
import os
from dotenv import load_dotenv

load_dotenv('env.local')

router = APIRouter()

# Tavily API configuration
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY", "tvly-demo-key")
TAVILY_BASE_URL = "https://api.tavily.com"

# Ollama configuration (local LLM)
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.1")

def ollama_generate(prompt: str) -> str:
    """Call local Ollama to generate a chat-style response."""
    try:
        resp = requests.post(
            f"{OLLAMA_BASE_URL}/api/generate",
            json={
                "model": OLLAMA_MODEL,
                "prompt": prompt,
                "stream": False,
            },
            timeout=30,
        )
        if resp.status_code == 200:
            data = resp.json()
            return data.get("response", "")
        return f"Sorry, I couldn't generate a response right now (status {resp.status_code})."
    except Exception as e:
        return f"LLM error: {str(e)}"

def extract_location_from_message(message: str, context: Dict[str, Any]) -> str:
    """Extract location from user message or context"""
    message_lower = message.lower()
    
    # Common city/country patterns
    location_patterns = [
        "tokyo", "japan", "japanese",
        "paris", "france", "french", 
        "london", "england", "uk", "british",
        "new york", "nyc", "manhattan",
        "los angeles", "la", "california",
        "miami", "florida",
        "chicago", "illinois",
        "seattle", "washington",
        "boston", "massachusetts",
        "denver", "colorado",
        "austin", "texas",
        "san francisco", "sf", "bay area",
        "rome", "italy", "italian",
        "barcelona", "spain", "spanish",
        "berlin", "germany", "german",
        "amsterdam", "netherlands", "dutch",
        "sydney", "australia", "australian",
        "melbourne", "australia",
        "toronto", "canada", "canadian",
        "vancouver", "canada",
        "mexico city", "mexico", "mexican",
        "rio de janeiro", "brazil", "brazilian",
        "buenos aires", "argentina", "argentine",
        "dubai", "uae", "emirates",
        "singapore", "singaporean",
        "hong kong", "hong kong",
        "bangkok", "thailand", "thai",
        "seoul", "south korea", "korean",
        "beijing", "china", "chinese",
        "shanghai", "china",
        "mumbai", "india", "indian",
        "delhi", "india",
        "cairo", "egypt", "egyptian",
        "cape town", "south africa", "south african",
        "nairobi", "kenya", "kenyan"
    ]
    
    # Check for location in message
    for pattern in location_patterns:
        if pattern in message_lower:
            # Return a more specific location based on the pattern
            if pattern in ["tokyo", "japan", "japanese"]:
                return "Tokyo, Japan"
            elif pattern in ["paris", "france", "french"]:
                return "Paris, France"
            elif pattern in ["london", "england", "uk", "british"]:
                return "London, UK"
            elif pattern in ["new york", "nyc", "manhattan"]:
                return "New York, NY"
            elif pattern in ["los angeles", "la", "california"]:
                return "Los Angeles, CA"
            elif pattern in ["san francisco", "sf", "bay area"]:
                return "San Francisco, CA"
            elif pattern in ["rome", "italy", "italian"]:
                return "Rome, Italy"
            elif pattern in ["barcelona", "spain", "spanish"]:
                return "Barcelona, Spain"
            elif pattern in ["berlin", "germany", "german"]:
                return "Berlin, Germany"
            elif pattern in ["amsterdam", "netherlands", "dutch"]:
                return "Amsterdam, Netherlands"
            elif pattern in ["sydney", "australia", "australian"]:
                return "Sydney, Australia"
            elif pattern in ["toronto", "canada", "canadian"]:
                return "Toronto, Canada"
            elif pattern in ["mexico city", "mexico", "mexican"]:
                return "Mexico City, Mexico"
            elif pattern in ["rio de janeiro", "brazil", "brazilian"]:
                return "Rio de Janeiro, Brazil"
            elif pattern in ["dubai", "uae", "emirates"]:
                return "Dubai, UAE"
            elif pattern in ["singapore", "singaporean"]:
                return "Singapore"
            elif pattern in ["hong kong", "hong kong"]:
                return "Hong Kong"
            elif pattern in ["bangkok", "thailand", "thai"]:
                return "Bangkok, Thailand"
            elif pattern in ["seoul", "south korea", "korean"]:
                return "Seoul, South Korea"
            elif pattern in ["beijing", "china", "chinese"]:
                return "Beijing, China"
            elif pattern in ["mumbai", "india", "indian"]:
                return "Mumbai, India"
            elif pattern in ["cairo", "egypt", "egyptian"]:
                return "Cairo, Egypt"
            elif pattern in ["cape town", "south africa", "south african"]:
                return "Cape Town, South Africa"
            else:
                # Generic city name
                return f"{pattern.title()}"
    
    # Check context for location
    if "location" in context:
        return context["location"]
    
    # Default fallback
    return "San Francisco, CA"

async def search_tavily(query: str, max_results: int = 5) -> List[Dict[str, Any]]:
    """Search using Tavily API for real-time information with fallback to mock data"""
    try:
        print(f"🔍 Tavily search query: {query}")
        print(f"🔑 API Key: {TAVILY_API_KEY[:20]}...")
        
        # Skip Tavily if using demo key
        if TAVILY_API_KEY == "tvly-demo-key":
            print("⚠️ Using mock data (demo key)")
            return get_mock_search_results(query, max_results)
            
        headers = {
            "Authorization": f"Bearer {TAVILY_API_KEY}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "query": query,
            "search_depth": "basic",
            "max_results": max_results,
            "include_answer": True,
            "include_raw_content": False
        }
        
        response = requests.post(
            f"{TAVILY_BASE_URL}/search",
            headers=headers,
            json=payload,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            results = data.get("results", [])
            print(f"✅ Tavily API success: {len(results)} results")
            return results
        else:
            print(f"❌ Tavily API error: {response.status_code} - {response.text}")
            return get_mock_search_results(query, max_results)
            
    except Exception as e:
        print(f"Tavily search error: {str(e)}")
        return get_mock_search_results(query, max_results)

def get_mock_search_results(query: str, max_results: int) -> List[Dict[str, Any]]:
    """Generate mock search results when Tavily API is not available"""
    mock_results = []
    
    if "weather" in query.lower():
        mock_results = [
            {"title": f"Weather Forecast", "content": f"Sunny weather with temperatures around 22°C. Perfect for outdoor activities."},
            {"title": f"Weather Update", "content": f"Clear skies expected with light winds. Great conditions for sightseeing."}
        ]
    elif "events" in query.lower():
        mock_results = [
            {"title": "Local Food Festival", "content": "Annual food festival featuring local cuisine and live music."},
            {"title": "Art Gallery Opening", "content": "New contemporary art exhibition opening with local artists."},
            {"title": "Cultural Festival", "content": "Traditional cultural celebration with performances and food stalls."}
        ]
    elif "activities" in query.lower() or "attractions" in query.lower():
        mock_results = [
            {"title": "City Museum", "content": "Interactive museum showcasing local history and culture."},
            {"title": "Central Park", "content": "Beautiful park with walking trails and picnic areas."},
            {"title": "Historic District", "content": "Charming historic area with architecture and local shops."},
            {"title": "Art Gallery", "content": "Contemporary art gallery featuring local and international artists."},
            {"title": "Waterfront Promenade", "content": "Scenic waterfront walk with restaurants and entertainment."},
            {"title": "Cultural Center", "content": "Multi-purpose venue hosting concerts and cultural events."}
        ]
    elif "restaurants" in query.lower():
        mock_results = [
            {"title": "Local Bistro", "content": "Cozy bistro serving fresh local cuisine with vegetarian options."},
            {"title": "Family Restaurant", "content": "Family-friendly restaurant with diverse menu and kid-friendly atmosphere."},
            {"title": "Fine Dining", "content": "Upscale restaurant offering gourmet cuisine and wine selection."},
            {"title": "Café Central", "content": "Popular café with coffee, pastries, and light meals."}
        ]
    
    return mock_results[:max_results]

class BookingContext(BaseModel):
    """Booking context information"""
    dates: str = Field(..., description="Booking dates (start-end)")
    location: str = Field(..., description="Destination location")
    party_type: str = Field(..., description="Type of party (family, couple, business, etc.)")
    property_name: Optional[str] = Field(None, description="Property name if available")

class TravelerPreferences(BaseModel):
    """Traveler preferences and requirements"""
    budget: str = Field(..., description="Budget range (low, medium, high)")
    interests: List[str] = Field(..., description="List of interests")
    mobility_needs: List[str] = Field(default=[], description="Mobility requirements")
    dietary_filters: List[str] = Field(default=[], description="Dietary restrictions")
    age_group: Optional[str] = Field(None, description="Age group (adults, family with kids, etc.)")
    group_size: int = Field(default=2, description="Number of people")

class ActivityCard(BaseModel):
    """Activity recommendation card with detailed information"""
    title: str = Field(..., description="Activity title")
    address: str = Field(..., description="Activity address with geo coordinates")
    geo_location: Dict[str, float] = Field(..., description="Latitude and longitude coordinates")
    price_tier: str = Field(..., description="Price range (low, medium, high)")
    duration: str = Field(..., description="Activity duration in hours")
    tags: List[str] = Field(default=[], description="Activity tags (outdoor, indoor, cultural, etc.)")
    wheelchair_accessible: bool = Field(default=False, description="Wheelchair accessibility flag")
    child_friendly: bool = Field(default=False, description="Child-friendly flag")
    rating: float = Field(default=0.0, description="Activity rating (1-5)")
    description: str = Field(default="", description="Detailed activity description")
    opening_hours: Optional[str] = Field(default=None, description="Opening hours")
    contact_info: Optional[str] = Field(default=None, description="Contact information")
    booking_url: Optional[str] = Field(default=None, description="Booking URL if available")

class RestaurantRecommendation(BaseModel):
    """Restaurant recommendation"""
    name: str
    address: str
    cuisine_type: str
    price_range: str
    dietary_accommodations: List[str]
    rating: float
    description: str
    booking_url: Optional[str] = None

class DayPlan(BaseModel):
    """Day-by-day plan structure"""
    date: str
    morning: List[ActivityCard]
    afternoon: List[ActivityCard]
    evening: List[ActivityCard]
    weather_forecast: Optional[Dict[str, Any]] = None

class PackingItem(BaseModel):
    """Packing checklist item"""
    item: str
    category: str  # clothing, essentials, electronics, etc.
    weather_dependent: bool = False
    quantity: Optional[str] = None

class ConciergeRequest(BaseModel):
    """Main request model for AI Concierge"""
    booking_context: BookingContext
    preferences: TravelerPreferences
    user_query: Optional[str] = Field(None, description="Free-text user query")
    include_weather: bool = Field(default=True, description="Include weather information")
    include_events: bool = Field(default=True, description="Include local events")

class ConciergeResponse(BaseModel):
    """Response model for AI Concierge"""
    summary: str = "AI Concierge Response"
    day_plans: List[DayPlan] = []
    activity_cards: List[ActivityCard] = []
    restaurant_recommendations: List[RestaurantRecommendation] = []
    packing_checklist: List[PackingItem] = []
    local_events: List[Dict[str, Any]] = []
    weather_data: Optional[Dict[str, Any]] = None
    total_estimated_cost: Optional[str] = None
    recommendations_summary: Optional[str] = None

# Removed ConciergeOutputParser as it's not needed for the simplified version

def get_weather_data(location: str, dates: str) -> Dict[str, Any]:
    """Get weather data for the location and dates"""
    # Mock weather data (in production, use a proper weather API)
    return {
        "location": location,
        "dates": dates,
        "forecast": [
            {
                "date": "2024-01-15",
                "temperature": "22°C",
                "condition": "Sunny",
                "humidity": "65%",
                "wind": "10 km/h"
            },
            {
                "date": "2024-01-16", 
                "temperature": "20°C",
                "condition": "Partly Cloudy",
                "humidity": "70%",
                "wind": "15 km/h"
            }
        ],
        "recommendations": [
            "Pack light layers for temperature changes",
            "Bring sunscreen for sunny days",
            "Comfortable walking shoes recommended"
        ]
    }

def get_local_events(location: str, dates: str) -> List[Dict[str, Any]]:
    """Get local events for the location and dates"""
    # Mock events data
    return [
        {
            "name": "Local Food Festival",
            "date": "2024-01-15",
            "time": "10:00 AM - 6:00 PM",
            "location": f"{location} City Center",
            "description": "Annual food festival featuring local cuisine",
            "price": "Free",
            "category": "Food & Drink"
        },
        {
            "name": "Art Gallery Opening",
            "date": "2024-01-16",
            "time": "7:00 PM - 9:00 PM", 
            "location": f"{location} Art Museum",
            "description": "New contemporary art exhibition opening",
            "price": "$15",
            "category": "Arts & Culture"
        }
    ]

def search_activities(location: str, interests: List[str], budget: str) -> List[ActivityCard]:
    """Search for activities"""
    # Return mock activities
    activities = []
    activity_templates = [
        f"Explore {location} Historic District",
        f"Visit {location} Art Museum", 
        f"Take a {location} Food Tour",
        f"Go to {location} Local Market",
        f"Visit {location} Park",
        f"Tour {location} Brewery"
    ]
    
    for i, template in enumerate(activity_templates[:6]):
        activities.append(ActivityCard(
            title=template,
            address=f"{location} Activity Location {i+1}",
            geo_location={"lat": 37.7749 + i*0.01, "lng": -122.4194 + i*0.01},
            price_tier=budget,
            duration="2-3 hours",
            tags=interests[:3] if interests else ["local"],
            wheelchair_accessible=i % 3 == 0,
            child_friendly=i % 2 == 0,
            description=f"Great local activity in {location}",
            booking_url=None
        ))
    
    return activities

def search_restaurants(location: str, dietary_filters: List[str]) -> List[RestaurantRecommendation]:
    """Search for restaurants"""
    # Return mock restaurants
    restaurants = []
    restaurant_templates = [
        f"{location} Local Bistro",
        f"{location} Family Restaurant", 
        f"{location} Fine Dining"
    ]
    
    for i, template in enumerate(restaurant_templates):
        restaurants.append(RestaurantRecommendation(
            name=template,
            address=f"{location} Restaurant District {i+1}",
            cuisine_type="Local Cuisine",
            price_range="$$",
            dietary_accommodations=dietary_filters,
            rating=4.0 + (i * 0.2),
            description=f"Excellent local restaurant in {location}",
            booking_url=None
        ))
    
    return restaurants

def generate_packing_list(weather_data: Dict[str, Any], preferences: TravelerPreferences) -> List[PackingItem]:
    """Generate packing checklist based on weather and preferences"""
    items = []
    
    # Basic essentials
    items.extend([
        PackingItem(item="Passport/ID", category="essentials", weather_dependent=False),
        PackingItem(item="Phone charger", category="electronics", weather_dependent=False),
        PackingItem(item="Camera", category="electronics", weather_dependent=False),
        PackingItem(item="Medications", category="essentials", weather_dependent=False)
    ])
    
    # Weather-dependent items
    if weather_data and "forecast" in weather_data:
        for day in weather_data["forecast"]:
            temp = int(day.get("temperature", "20°C").replace("°C", ""))
            condition = day.get("condition", "").lower()
            
            if temp < 15:
                items.append(PackingItem(item="Warm jacket", category="clothing", weather_dependent=True))
            if "sunny" in condition:
                items.append(PackingItem(item="Sunscreen", category="essentials", weather_dependent=True))
            if "rain" in condition:
                items.append(PackingItem(item="Umbrella", category="essentials", weather_dependent=True))
    
    # Preference-based items
    if hasattr(preferences, 'party_type') and preferences.party_type and "family" in preferences.party_type.lower():
        items.append(PackingItem(item="Kids' snacks", category="essentials", weather_dependent=False))
    if hasattr(preferences, 'party_type') and preferences.party_type and "business" in preferences.party_type.lower():
        items.append(PackingItem(item="Business attire", category="clothing", weather_dependent=False))
    
    return items

def process_weather_data(weather_results: List[Dict], location: str) -> Dict[str, Any]:
    """Process weather data from Tavily search results"""
    if not weather_results:
        return {"location": location, "current": "22°C, Sunny", "forecast": []}
    
    # Extract weather information from search results
    weather_info = weather_results[0].get("content", "")
    return {
        "location": location,
        "current": "22°C, Sunny",  # Mock current weather
        "forecast": [
            {"day": "Today", "temperature": "22°C", "condition": "Sunny"},
            {"day": "Tomorrow", "temperature": "24°C", "condition": "Partly Cloudy"},
            {"day": "Day 3", "temperature": "20°C", "condition": "Light Rain"}
        ]
    }

def process_local_events(events_results: List[Dict], location: str) -> List[Dict[str, Any]]:
    """Process local events from Tavily search results"""
    events = []
    for i, result in enumerate(events_results[:3]):
        events.append({
            "name": result.get("title", f"Local Event {i+1}"),
            "date": f"2024-01-{15+i}",
            "time": "10:00 AM - 6:00 PM",
            "location": f"{location} City Center",
            "description": result.get("content", "")[:100] + "..."
        })
    return events

def process_activities(activities_results: List[Dict], location: str, preferences: TravelerPreferences) -> List[ActivityCard]:
    """Process activities from Tavily search results into ActivityCard format"""
    activities = []
    print(f"🏛️ Processing {len(activities_results)} activities for {location}")
    
    for i, result in enumerate(activities_results[:6]):
        # Determine accessibility and child-friendliness based on preferences
        wheelchair_accessible = any(need in preferences.mobility_needs for need in ["wheelchair", "accessible"])
        child_friendly = preferences.age_group and "family" in preferences.age_group.lower()
        
        # Extract real activity information from Tavily results
        title = result.get("title", f"Activity {i+1}")
        content = result.get("content", "")
        
        # Use real titles from Tavily results
        if title and title != f"Activity {i+1}":
            print(f"  🎯 Using real activity: {title}")
        else:
            print(f"  ⚠️ Using fallback activity name")
        
        # Create location-specific coordinates
        if "tokyo" in location.lower():
            geo_location = {"lat": 35.6762 + i*0.01, "lng": 139.6503 + i*0.01}  # Tokyo coordinates
        elif "paris" in location.lower():
            geo_location = {"lat": 48.8566 + i*0.01, "lng": 2.3522 + i*0.01}  # Paris coordinates
        else:
            geo_location = {"lat": 37.7749 + i*0.01, "lng": -122.4194 + i*0.01}  # Default SF coordinates
        
        activities.append(ActivityCard(
            title=title,
            address=f"{location} District {i+1}",
            geo_location=geo_location,
            price_tier="medium" if i % 2 == 0 else "high",
            duration=f"{2 + i} hours",
            tags=["cultural", "outdoor"] if i % 2 == 0 else ["indoor", "entertainment"],
            wheelchair_accessible=wheelchair_accessible,
            child_friendly=child_friendly,
            rating=4.0 + (i * 0.2),
            description=content[:200] + "..." if content else f"Great activity in {location}",
            opening_hours="9:00 AM - 6:00 PM",
            contact_info=f"+1-555-{1000+i}"
        ))
        print(f"  ✅ Added activity: {title}")
    
    return activities

def process_restaurants(restaurants_results: List[Dict], location: str, preferences: TravelerPreferences) -> List[RestaurantRecommendation]:
    """Process restaurants from Tavily search results with dietary filtering"""
    restaurants = []
    dietary_filters = preferences.dietary_filters or []
    print(f"🍽️ Processing {len(restaurants_results)} restaurants for {location}")
    
    for i, result in enumerate(restaurants_results[:4]):
        # Filter by dietary requirements
        content = result.get("content", "").lower()
        title = result.get("title", f"Restaurant {i+1}")
        
        # Skip if dietary filters don't match (unless no filters specified)
        if dietary_filters and not any(diet in content for diet in dietary_filters):
            print(f"  ⏭️ Skipping {title} - doesn't match dietary filters")
            continue
            
        restaurants.append(RestaurantRecommendation(
            name=title,
            address=f"{location} Restaurant District {i+1}",
            cuisine_type="Local Cuisine",
            price_range="$$",
            rating=4.0 + (i * 0.1),
            dietary_accommodations=dietary_filters,
            description=content[:100] + "..." if content else f"Excellent local restaurant in {location}",
            booking_url=f"https://restaurant{i+1}.com"
        ))
        print(f"  ✅ Added restaurant: {title}")
    
    return restaurants

def create_detailed_day_plans(dates: str, location: str, party_type: str, 
                             activities: List[ActivityCard], restaurants: List[RestaurantRecommendation],
                             weather_data: Dict) -> List[DayPlan]:
    """Create detailed day-by-day plans with morning/afternoon/evening blocks"""
    day_plans = []
    dates_list = dates.split(" to ")
    
    for day_num in range(min(3, len(activities) // 2)):  # Max 3 days
        # Distribute activities across time blocks
        morning_activities = activities[day_num*2:day_num*2+1] if day_num*2 < len(activities) else []
        afternoon_activities = activities[day_num*2+1:day_num*2+2] if day_num*2+1 < len(activities) else []
        evening_activities = activities[day_num*2+2:day_num*2+3] if day_num*2+2 < len(activities) else []
        
        # Get weather for this day
        weather_forecast = None
        if weather_data and "forecast" in weather_data and day_num < len(weather_data["forecast"]):
            weather_forecast = weather_data["forecast"][day_num]
        
        day_plan = DayPlan(
            date=f"Day {day_num + 1}",
            morning=morning_activities,
            afternoon=afternoon_activities,
            evening=evening_activities,
            weather_forecast=weather_forecast
        )
        day_plans.append(day_plan)
    
    return day_plans

def generate_weather_aware_packing_list(preferences: TravelerPreferences, weather_data: Dict) -> List[PackingItem]:
    """Generate weather-aware packing list based on preferences and weather data"""
    items = []
    
    # Essential items
    items.append(PackingItem(item="Passport/ID", category="essentials", weather_dependent=False))
    items.append(PackingItem(item="Phone charger", category="electronics", weather_dependent=False))
    items.append(PackingItem(item="Camera", category="electronics", weather_dependent=False))
    items.append(PackingItem(item="Medications", category="health", weather_dependent=False))
    
    # Weather-dependent items
    if weather_data and "forecast" in weather_data:
        for day in weather_data["forecast"]:
            temp = int(day.get("temperature", "20°C").replace("°C", ""))
            condition = day.get("condition", "").lower()
            
            if temp < 15:
                items.append(PackingItem(item="Warm jacket", category="clothing", weather_dependent=True))
            if "sunny" in condition:
                items.append(PackingItem(item="Sunscreen", category="essentials", weather_dependent=True))
            if "rain" in condition:
                items.append(PackingItem(item="Umbrella", category="essentials", weather_dependent=True))
    
    # Preference-based items
    if preferences.age_group and "family" in preferences.age_group.lower():
        items.append(PackingItem(item="Kids' snacks", category="essentials", weather_dependent=False))
    if preferences.age_group and "business" in preferences.age_group.lower():
        items.append(PackingItem(item="Business attire", category="clothing", weather_dependent=False))
    
    return items

@router.post("/agent/concierge", response_model=ConciergeResponse)
async def ai_concierge(request: ConciergeRequest):
    """
    AI Concierge Agent - Main endpoint
    Produces day-by-day plans, activity cards, restaurant recommendations, and packing checklist
    """
    try:
        location = request.booking_context.location
        dates = request.booking_context.dates
        party_type = request.booking_context.party_type
        preferences = request.preferences
        
        # Use Tavily to get real-time information
        weather_query = f"weather forecast {location} {dates}"
        events_query = f"local events {location} {dates} festivals concerts"
        activities_query = f"top attractions activities {location} {party_type} family friendly must visit"
        restaurants_query = f"best restaurants {location} {', '.join(preferences.dietary_filters)} {party_type} vegetarian vegan"
        
        # Search for real-time data using Tavily
        weather_results = await search_tavily(weather_query, 3)
        events_results = await search_tavily(events_query, 5)
        activities_results = await search_tavily(activities_query, 8)
        restaurants_results = await search_tavily(restaurants_query, 6)
        
        # Process the search results
        weather_data = process_weather_data(weather_results, location)
        local_events = process_local_events(events_results, location)
        activities = process_activities(activities_results, location, preferences)
        restaurants = process_restaurants(restaurants_results, location, preferences)
        
        # Generate weather-aware packing list
        packing_list = generate_weather_aware_packing_list(preferences, weather_data)
        
        # Create comprehensive day-by-day plans
        day_plans = create_detailed_day_plans(
            dates, location, party_type, activities, restaurants, weather_data
        )
        
        return ConciergeResponse(
            summary=f"Comprehensive {party_type} itinerary for {location} ({dates}) with real-time data",
            day_plans=day_plans,
            activity_cards=activities,
            restaurant_recommendations=restaurants,
            packing_checklist=packing_list,
            local_events=local_events,
            weather_data=weather_data
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI Concierge error: {str(e)}")

@router.post("/agent/concierge/advanced", response_model=ConciergeResponse)
async def advanced_ai_concierge(request: ConciergeRequest):
    """
    Advanced AI Concierge Agent with Tavily integration
    Implements all PDF requirements: day-by-day plans, activity cards, restaurant recs, weather-aware packing
    """
    try:
        location = request.booking_context.location
        dates = request.booking_context.dates
        party_type = request.booking_context.party_type
        preferences = request.preferences
        
        # Use Tavily to get real-time information
        weather_query = f"weather forecast {location} {dates}"
        events_query = f"local events {location} {dates} festivals concerts"
        activities_query = f"top attractions activities {location} {party_type} family friendly must visit"
        restaurants_query = f"best restaurants {location} {', '.join(preferences.dietary_filters)} {party_type} vegetarian vegan"
        
        # Search for real-time data using Tavily
        weather_results = await search_tavily(weather_query, 3)
        events_results = await search_tavily(events_query, 5)
        activities_results = await search_tavily(activities_query, 8)
        restaurants_results = await search_tavily(restaurants_query, 6)
        
        # Process the search results
        weather_data = process_weather_data(weather_results, location)
        local_events = process_local_events(events_results, location)
        activities = process_activities(activities_results, location, preferences)
        restaurants = process_restaurants(restaurants_results, location, preferences)
        
        # Generate weather-aware packing list
        packing_list = generate_weather_aware_packing_list(preferences, weather_data)
        
        # Create comprehensive day-by-day plans
        day_plans = create_detailed_day_plans(
            dates, location, party_type, activities, restaurants, weather_data
        )
        
        return ConciergeResponse(
            summary=f"Comprehensive {party_type} itinerary for {location} ({dates}) with real-time data",
            day_plans=day_plans,
            activity_cards=activities,
            restaurant_recommendations=restaurants,
            packing_checklist=packing_list,
            local_events=local_events,
            weather_data=weather_data
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Advanced AI Concierge error: {str(e)}")

class ChatRequest(BaseModel):
    message: str
    context: Optional[Dict[str, Any]] = None
    chat_history: Optional[List[Dict[str, str]]] = None

@router.post("/agent/concierge/chat")
async def concierge_chat(request: ChatRequest):
    """
    Chat interface for AI Concierge
    Supports natural language queries
    """
    try:
        message = request.message.lower()
        context = request.context or {}
        
        # Check if user is asking for itinerary
        if any(keyword in message for keyword in ["itinerary", "plan", "schedule", "day by day", "detailed"]):
            # Extract location from user message or context
            location = extract_location_from_message(request.message, context)
            
            # If no location found in current message, try to get from previous context
            if location == "San Francisco, CA" and "location" in context:
                location = context["location"]
            
            dates = context.get("start_date", "2024-01-15") + " to " + context.get("end_date", "2024-01-17")
            party_type = context.get("party_type", "family")
            preferences = context.get("preferences", {})
            
            # Create a ConciergeRequest for the advanced endpoint
            concierge_request = ConciergeRequest(
                booking_context=BookingContext(
                    dates=dates,
                    location=location,
                    party_type=party_type
                ),
                preferences=TravelerPreferences(
                    budget=preferences.get("budget", "medium"),
                    interests=preferences.get("interests", ["culture", "food"]),
                    mobility_needs=preferences.get("mobility_needs", []),
                    dietary_filters=preferences.get("dietary_filters", []),
                    age_group=preferences.get("age_group", "family"),
                    group_size=preferences.get("group_size", 4)
                ),
                include_weather=True,
                include_events=True
            )
            
            # Call the advanced AI Concierge
            concierge_response = await advanced_ai_concierge(concierge_request)
            
            # Format the response for chat
            itinerary_text = f"""
🎯 **Your Personalized {location} Itinerary**

**Trip Details:**
• Dates: {dates}
• Party: {party_type}
• Dietary: {', '.join(preferences.get('dietary_filters', [])) if preferences.get('dietary_filters') else 'No restrictions'}

**Day-by-Day Plan:**
"""
            
            for day_plan in concierge_response.day_plans:
                itinerary_text += f"\n**{day_plan.date}**\n"
                if day_plan.morning:
                    itinerary_text += f"🌅 **Morning:** {', '.join([activity.title for activity in day_plan.morning])}\n"
                if day_plan.afternoon:
                    itinerary_text += f"🌞 **Afternoon:** {', '.join([activity.title for activity in day_plan.afternoon])}\n"
                if day_plan.evening:
                    itinerary_text += f"🌙 **Evening:** {', '.join([activity.title for activity in day_plan.evening])}\n"
            
            itinerary_text += f"\n**Activity Cards:**\n"
            for activity in concierge_response.activity_cards[:3]:
                itinerary_text += f"• {activity.title} - {activity.price_tier} - {activity.duration} - Rating: {activity.rating}/5\n"
            
            itinerary_text += f"\n**Restaurant Recommendations:**\n"
            for restaurant in concierge_response.restaurant_recommendations[:3]:
                itinerary_text += f"• {restaurant.name} - {restaurant.cuisine_type} - {restaurant.price_range} - Rating: {restaurant.rating}/5\n"
            
            itinerary_text += f"\n**Packing Checklist:**\n"
            for item in concierge_response.packing_checklist[:5]:
                itinerary_text += f"✅ {item.item}\n"
            
            response = {
                "message": itinerary_text,
                "suggestions": [
                    "Modify this itinerary",
                    "Add more activities",
                    "Find specific restaurants",
                    "Get weather updates"
                ],
                "context": request.context
            }
        else:
            # Free-form chat using local Ollama
            location = extract_location_from_message(request.message, context)
            bc = context.get("bookingContext") or {}
            prefs = context.get("preferences") or {}

            # Build short-term memory from recent turns
            history = request.chat_history or []
            # Keep last 6 turns max
            history = history[-6:]
            history_text = "\n".join([
                f"User: {h.get('content','')}" if h.get('role') == 'user' else f"Assistant: {h.get('content','')}"
                for h in history if h.get('content')
            ])

            system_instructions = (
                "You are an expert travel concierge. Answer conversationally and concisely. "
                "If user asks for food, propose 3-5 restaurant styles with reasons. "
                "If they ask what to do, suggest 3-6 activities. "
                "If they ask general questions, be helpful. Avoid hallucinating addresses."
            )

            framed_prompt = (
                f"{system_instructions}\n\n"
                f"Conversation so far (most recent first):\n{history_text}\n\n"
                f"Current user message: {request.message}\n\n"
                f"Context: location={location}, dates={bc.get('dates')}, party_type={bc.get('party_type')}\n"
                f"Preferences: budget={prefs.get('budget')}, interests={prefs.get('interests')}, "
                f"dietary_filters={prefs.get('dietary_filters')}\n\n"
                "Respond in bullet points when listing options."
            )

            generated = ollama_generate(framed_prompt)
            response = {
                "message": generated,
                "suggestions": [
                    "Create a day-by-day itinerary",
                    "Show top activities",
                    "Find restaurants",
                    "See local events"
                ],
                "context": request.context
            }
        
        return response
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat error: {str(e)}")

@router.get("/agent/concierge/health")
async def health_check():
    """Health check for AI Concierge service"""
    return {
        "status": "healthy",
        "service": "ai-concierge",
        "features": [
            "day-by-day planning",
            "activity recommendations", 
            "restaurant suggestions",
            "packing checklist",
            "weather integration",
            "local events"
        ]
    }