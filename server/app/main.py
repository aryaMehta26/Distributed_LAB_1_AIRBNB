from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from pathlib import Path
import os

# Import configuration
from app.config import settings

# Import database
from app.database import get_mongodb_client, ping_database, close_mongodb_connection

# Import routers
from app.api import auth, properties, bookings, users, favorites, uploads
from app.agent import concierge

# Initialize MongoDB connection
# Connection will be established on first use via get_db()

# Create FastAPI app
app = FastAPI(
    title="Airbnb Clone API",
    description="Backend API for Airbnb Clone with AI Concierge",
    version="1.0.0",
    redirect_slashes=True
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create uploads directory if it doesn't exist
upload_dir = Path(settings.UPLOAD_DIR)
upload_dir.mkdir(exist_ok=True)

# Mount static files for uploads
if os.path.exists(settings.UPLOAD_DIR):
    app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include routers
app.include_router(auth.router)
app.include_router(properties.router)
app.include_router(bookings.router)
app.include_router(users.router)
app.include_router(favorites.router)
app.include_router(uploads.router)
app.include_router(concierge.router)

# Start Kafka consumer on startup
@app.on_event("startup")
async def startup_event():
    """Start Kafka consumer for async booking processing"""
    try:
        from app.utils.kafka_consumer import get_booking_consumer
        consumer = get_booking_consumer()
        consumer.start()
        print("✅ Kafka consumer started")
    except Exception as e:
        print(f"⚠️  Failed to start Kafka consumer: {e}")
        print("   Continuing without Kafka (events will be logged but not processed)")

@app.on_event("shutdown")
async def shutdown_event():
    """Stop Kafka consumer on shutdown"""
    try:
        from app.utils.kafka_consumer import get_booking_consumer
        consumer = get_booking_consumer()
        consumer.stop()
        print("✅ Kafka consumer stopped")
    except Exception as e:
        print(f"⚠️  Error stopping Kafka consumer: {e}")

# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "Airbnb Clone API",
        "version": "1.0.0",
        "docs": "/docs",
        "redoc": "/redoc"
    }

# Health check endpoint
@app.get("/health")
async def health_check():
    is_connected = await ping_database()
    return {
        "status": "healthy" if is_connected else "unhealthy",
        "database": "connected" if is_connected else "disconnected"
    }

# Shutdown event
@app.on_event("shutdown")
async def shutdown_event():
    await close_mongodb_connection()

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "detail": "Internal server error",
            "message": str(exc) if settings.HOST == "localhost" else "An error occurred"
        },
        headers={
            "Access-Control-Allow-Origin": request.headers.get("origin", "*"),
            "Access-Control-Allow-Credentials": "true",
            "Access-Control-Allow-Methods": "*",
            "Access-Control-Allow-Headers": "*",
        }
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=True
    )
