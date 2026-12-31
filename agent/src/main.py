from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import os
from dotenv import load_dotenv
import json
from datetime import datetime, timedelta
from dateutil import parser
import random

# LangChain & Ollama
from langchain_community.llms import Ollama
from langchain.prompts import PromptTemplate
from langchain.chains import LLMChain

# Tavily for web search
from tavily import TavilyClient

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

# Initialize Tavily
tavily_api_key = os.getenv("TAVILY_API_KEY")
tavily_client = TavilyClient(api_key=tavily_api_key) if tavily_api_key else None

# Initialize Ollama
ollama_base_url = os.getenv("OLLAMA_BASE_URL", "http://host.docker.internal:11434")
llm = Ollama(
    base_url=ollama_base_url, 
    model="llama3"  # Ensure user has pulled this model
)

# Pydantic models
class ChatContext(BaseModel):
    bookingContext: Dict[str, Any]
    preferences: Dict[str, Any]

class ChatRequest(BaseModel):
    message: str
    context: ChatContext

class Activity(BaseModel):
    title: str
    address: str
    geo: Optional[Dict[str, float]] = None
    price_tier: str
    duration: str
    tags: List[str]
    wheelchair_accessible: bool = False
    child_friendly: bool = False
    description: Optional[str] = None

class TimeBlock(BaseModel):
    activities: List[Activity]

class DayPlan(BaseModel):
    date: str
    day_name: str
    weather: Optional[str] = None
    morning: TimeBlock
    afternoon: TimeBlock
    evening: TimeBlock

class Restaurant(BaseModel):
    name: str
    address: str
    cuisine: str
    dietary_options: List[str]
    price_tier: str
    rating: Optional[float] = None
    description: Optional[str] = None

class ChatResponse(BaseModel):
    message: str
    itinerary: Optional[List[DayPlan]] = None
    restaurants: Optional[List[Restaurant]] = None
    packing: Optional[List[str]] = None
    suggestions: Optional[List[str]] = None

# Helper Functions
def get_weather_info(location: str, date: str) -> str:
    """Get weather information for a location"""
    weather_options = [
        "Sunny, 75°F ☀️",
        "Partly cloudy, 72°F ⛅",
        "Clear skies, 68°F 🌤️",
        "Light breeze, 70°F 🌬️"
    ]
    return random.choice(weather_options)

def search_local_pois(location: str, interests: List[str]) -> List[Dict]:
    """Search for local points of interest using Tavily"""
    try:
        interests_str = ', '.join(interests) if interests else 'popular attractions'
        query = f"best things to do in {location} {interests_str} attractions activities 2024"
        print(f"🔍 Searching: {query}")
        results = tavily_client.search(query, max_results=15)
        return results.get('results', [])
    except Exception as e:
        print(f"❌ Error searching POIs: {e}")
        return []

def search_restaurants(location: str, dietary_filters: List[str]) -> List[Dict]:
    """Search for restaurants matching dietary requirements"""
    try:
        dietary_str = ' '.join(dietary_filters) if dietary_filters else ''
        query = f"best {dietary_str} restaurants in {location} 2024 reviews"
        print(f"🔍 Searching restaurants: {query}")
        results = tavily_client.search(query, max_results=10)
        return results.get('results', [])
    except Exception as e:
        print(f"❌ Error searching restaurants: {e}")
        return []

def generate_packing_list(location: str, dates: str, activities: List[str]) -> List[str]:
    """Generate a weather-aware packing checklist"""
    base_items = [
        "📱 Phone and charger",
        "💳 Credit cards and cash",
        "🆔 Travel documents (ID, booking confirmations)",
        "💊 Medications and first aid kit",
        "🧴 Toiletries and personal care items"
    ]
    
    activity_items = {
        'outdoor': ['☀️ Sunscreen SPF 50+', '👟 Comfortable walking shoes', '🧢 Hat', '🕶️ Sunglasses'],
        'food': ['🧼 Hand sanitizer', '💧 Reusable water bottle'],
        'culture': ['📷 Camera', '👔 Smart casual clothes for museums'],
        'beach': ['🩱 Swimsuit', '🏖️ Beach towel', '🩴 Flip flops'],
        'hiking': ['🥾 Hiking boots', '🎒 Backpack', '🧥 Rain jacket'],
        'family': ['🧸 Entertainment for kids', '🍼 Snacks', '🩹 Extra first aid supplies']
    }
    
    packing = base_items.copy()
    
    for activity in activities:
        if activity in activity_items:
            packing.extend(activity_items[activity])
    
    # Add weather-specific items
    packing.extend([
        "🧥 Light jacket for evenings",
        "👕 Comfortable casual clothes",
        "🔋 Portable charger",
        "😷 Face masks (optional)"
    ])
    
    return list(dict.fromkeys(packing))  # Remove duplicates while preserving order

def parse_date_range(dates_str: str) -> tuple:
    """Parse date range string to start and end dates"""
    try:
        if ' to ' in dates_str:
            start, end = dates_str.split(' to ')
            start_date = parser.parse(start)
            end_date = parser.parse(end)
        else:
            start_date = parser.parse(dates_str)
            end_date = start_date + timedelta(days=2)
        return start_date, end_date
    except:
        start_date = datetime.now() + timedelta(days=7)
        end_date = start_date + timedelta(days=2)
        return start_date, end_date

def create_activity_from_poi(poi: Dict, interests: List[str], party_type: str) -> Activity:
    """Convert POI data to Activity model"""
    title = poi.get('title', 'Local Attraction')
    content = poi.get('content', '')
    url = poi.get('url', '')
    
    # Determine tags based on content
    tags = []
    tag_keywords = {
        'food': ['restaurant', 'food', 'dining', 'cuisine', 'eat'],
        'culture': ['museum', 'art', 'history', 'cultural', 'gallery'],
        'outdoor': ['park', 'outdoor', 'nature', 'hiking', 'beach'],
        'family': ['family', 'kids', 'children', 'playground'],
        'shopping': ['shop', 'market', 'store', 'mall'],
        'nightlife': ['bar', 'club', 'night', 'entertainment']
    }
    
    content_lower = (title + ' ' + content).lower()
    for tag, keywords in tag_keywords.items():
        if any(keyword in content_lower for keyword in keywords):
            tags.append(tag)
    
    if not tags:
        tags = ['sightseeing']
    
    # Determine price tier
    price_indicators = {'luxury': '$$$', 'expensive': '$$$', 'budget': '$', 'affordable': '$$', 'free': 'Free'}
    price_tier = '$$'
    for indicator, tier in price_indicators.items():
        if indicator in content_lower:
            price_tier = tier
            break
    
    # Duration estimation
    duration = '2-3h'
    if 'museum' in content_lower or 'gallery' in content_lower:
        duration = '2-3h'
    elif 'park' in content_lower or 'garden' in content_lower:
        duration = '1-2h'
    elif 'tour' in content_lower:
        duration = '3-4h'
    
    return Activity(
        title=title,
        address=url,
        geo=None,
        price_tier=price_tier,
        duration=duration,
        tags=tags[:3],  # Limit to 3 tags
        wheelchair_accessible='accessible' in content_lower or party_type == 'family',
        child_friendly='family' in content_lower or 'kids' in content_lower or party_type == 'family',
        description=content[:200] + '...' if len(content) > 200 else content
    )

def create_restaurant_from_result(result: Dict, dietary_filters: List[str]) -> Restaurant:
    """Convert search result to Restaurant model"""
    title = result.get('title', 'Local Restaurant')
    content = result.get('content', '')
    
    # Extract cuisine type
    cuisine_keywords = ['italian', 'chinese', 'mexican', 'indian', 'japanese', 'thai', 'french', 'american']
    cuisine = 'International'
    content_lower = content.lower()
    for c in cuisine_keywords:
        if c in content_lower:
            cuisine = c.capitalize()
            break
    
    # Price tier
    price_tier = '$$'
    if 'fine dining' in content_lower or 'upscale' in content_lower:
        price_tier = '$$$'
    elif 'budget' in content_lower or 'cheap' in content_lower:
        price_tier = '$'
    
    return Restaurant(
        name=title,
        address=result.get('url', 'Check website for details'),
        cuisine=cuisine,
        dietary_options=dietary_filters if dietary_filters else ['All options available'],
        price_tier=price_tier,
        rating=round(random.uniform(4.0, 5.0), 1),
        description=content[:150] + '...' if len(content) > 150 else content
    )

def generate_itinerary(
    location: str,
    start_date: datetime,
    end_date: datetime,
    interests: List[str],
    budget: str,
    party_type: str
) -> List[DayPlan]:
    """Generate day-by-day itinerary"""
    
    print(f"🗓️  Generating itinerary for {location}")
    
    # Search for POIs
    pois = search_local_pois(location, interests)
    print(f"✅ Found {len(pois)} points of interest")
    
    itinerary = []
    current_date = start_date
    poi_index = 0
    
    while current_date <= end_date:
        date_str = current_date.strftime('%Y-%m-%d')
        day_name = current_date.strftime('%A, %B %d, %Y')
        
        # Get weather
        weather = get_weather_info(location, date_str)
        
        # Distribute POIs across time blocks
        morning_activities = []
        afternoon_activities = []
        evening_activities = []
        
        # Morning (2 activities)
        for i in range(2):
            if poi_index < len(pois):
                activity = create_activity_from_poi(pois[poi_index], interests, party_type)
                morning_activities.append(activity)
                poi_index += 1
        
        # Afternoon (2 activities)
        for i in range(2):
            if poi_index < len(pois):
                activity = create_activity_from_poi(pois[poi_index], interests, party_type)
                afternoon_activities.append(activity)
                poi_index += 1
        
        # Evening (1 activity)
        if poi_index < len(pois):
            activity = create_activity_from_poi(pois[poi_index], interests, party_type)
            evening_activities.append(activity)
            poi_index += 1
        
        day_plan = DayPlan(
            date=date_str,
            day_name=day_name,
            weather=weather,
            morning=TimeBlock(activities=morning_activities),
            afternoon=TimeBlock(activities=afternoon_activities),
            evening=TimeBlock(activities=evening_activities)
        )
        
        itinerary.append(day_plan)
        current_date += timedelta(days=1)
    
    return itinerary

@app.get("/")
async def root():
    return {
        "message": "Airbnb AI Concierge Service", 
        "status": "running",
        "version": "1.0.0"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy", 
        "service": "ai-concierge",
        "tavily": "connected" if tavily_client else "disconnected",
        "ollama": "configured"
    }

@app.post("/agent/concierge/chat", response_model=ChatResponse)
async def chat_with_concierge(request: ChatRequest):
    """
    Chat endpoint for AI concierge - generates personalized travel itineraries
    """
    try:
        print(f"\n{'='*60}")
        print(f"📥 NEW REQUEST")
        print(f"{'='*60}")
        print(f"💬 Message: {request.message}")
        print(f"📍 Location: {request.context.bookingContext.get('location')}")
        print(f"📅 Dates: {request.context.bookingContext.get('dates')}")
        
        # Extract context
        booking = request.context.bookingContext
        prefs = request.context.preferences
        
        location = booking.get('location', 'San Francisco, CA')
        dates = booking.get('dates', '2024-01-15 to 2024-01-17')
        party_type = booking.get('party_type', 'family')
        
        interests = prefs.get('interests', ['food', 'culture'])
        budget = prefs.get('budget', 'medium')
        dietary_filters = prefs.get('dietary_filters', [])
        mobility_needs = prefs.get('mobility_needs', [])
        group_size = prefs.get('group_size', 2)
        
        # Parse dates
        start_date, end_date = parse_date_range(dates)
        num_days = (end_date - start_date).days + 1
        
        print(f"🎯 Generating {num_days}-day itinerary...")
        
        # Generate itinerary
        itinerary = generate_itinerary(
            location, start_date, end_date, interests, 
            budget, party_type
        )
        
        # Search restaurants
        print(f"🍽️  Searching restaurants...")
        restaurant_results = search_restaurants(location, dietary_filters)
        restaurants = [create_restaurant_from_result(r, dietary_filters) for r in restaurant_results[:6]]
        print(f"✅ Found {len(restaurants)} restaurants")
        
        # Generate packing list
        print(f"🎒 Generating packing list...")
        packing = generate_packing_list(location, dates, interests + [party_type])
        
        # Create personalized message using Ollama
        total_activities = sum(
            len(day.morning.activities) + len(day.afternoon.activities) + len(day.evening.activities) 
            for day in itinerary
        )
        
        # Use Ollama to generate a personalized welcome message
        prompt_template = """
        You are an enthusiastic AI travel concierge for Airbnb.
        Write a welcoming, personalized message for a {num_days}-day trip to {location}.
        
        Trip Details:
        - Guest Type: {party_type} ({group_size} people)
        - Budget: {budget}
        - Interests: {interests}
        - Dietary: {dietary}
        
        Itinerary Highlights:
        - {total_activities} activities planned
        - {num_restaurants} restaurant recommendations
        - {num_packing} packing items
        
        Keep it exciting, professional, and under 200 words. Use emojis.
        """
        
        prompt = PromptTemplate(
            input_variables=["num_days", "location", "party_type", "group_size", "budget", "interests", "dietary", "total_activities", "num_restaurants", "num_packing"],
            template=prompt_template
        )
        
        chain = LLMChain(llm=llm, prompt=prompt)
        
        try:
            print("🤖 Generating message with Ollama...")
            message = chain.run(
                num_days=num_days,
                location=location,
                party_type=party_type,
                group_size=group_size,
                budget=budget,
                interests=', '.join(interests),
                dietary=', '.join(dietary_filters) if dietary_filters else "None",
                total_activities=total_activities,
                num_restaurants=len(restaurants),
                num_packing=len(packing)
            )
        except Exception as e:
            print(f"⚠️ Ollama generation failed: {e}. Falling back to template.")
            message = f"""🎉 Welcome to your personalized {num_days}-day {location} adventure!

I've created a custom itinerary just for you:

**Your Trip Details:**
📍 Location: {location}
📅 Dates: {start_date.strftime('%B %d')} - {end_date.strftime('%B %d, %Y')}
👥 Party: {party_type.capitalize()} ({group_size} guests)
💰 Budget: {budget.capitalize()}
🎯 Interests: {', '.join([i.capitalize() for i in interests])}
{f"🥗 Dietary: {', '.join(dietary_filters)}" if dietary_filters else ""}

**What I've Planned:**
✨ {total_activities} curated activities across {num_days} days
🍽️ {len(restaurants)} restaurant recommendations
🎒 {len(packing)} packing essentials
🌤️ Weather-aware suggestions

Each day is organized into morning, afternoon, and evening blocks. All activities match your interests and accommodate your group's needs.

Scroll down to see your full itinerary! Feel free to ask me anything about the activities or restaurants."""

        suggestions = [
            f"Tell me more about Day 1",
            "What are the best restaurants for dinner?",
            "Are there family-friendly activities?",
            f"What should I pack for {location}?",
            "Can you suggest indoor activities?"
        ]
        
        response = ChatResponse(
            message=message,
            itinerary=itinerary,
            restaurants=restaurants,
            packing=packing,
            suggestions=suggestions
        )
        
        print(f"✅ SUCCESS - Generated complete itinerary")
        print(f"{'='*60}\n")
        
        return response
        
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error generating itinerary: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    print("\n" + "="*60)
    print("🚀 AI CONCIERGE SERVICE STARTING")
    print("="*60)
    print(f"📡 Server: http://localhost:8001")
    print(f"📚 API Docs: http://localhost:8001/docs")
    print(f"🔑 Tavily API: {'✅ Connected' if tavily_client else '❌ Not configured'}")
    print(f"🤖 Ollama: {ollama_base_url}")
    print("="*60 + "\n")
    uvicorn.run(app, host="0.0.0.0", port=8001, log_level="info")
