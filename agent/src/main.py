from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Airbnb AI Concierge", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Airbnb AI Concierge Service"}

@app.post("/concierge")
async def concierge_service(request: dict):
    # TODO: Implement AI concierge logic
    return {
        "itinerary": "Sample itinerary",
        "activities": ["Activity 1", "Activity 2"],
        "restaurants": ["Restaurant 1", "Restaurant 2"],
        "packing_list": ["Item 1", "Item 2"]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
