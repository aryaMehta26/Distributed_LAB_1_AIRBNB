from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# Import configuration
from app.config import settings

# Import database
from app.database import ping_database, close_mongodb_connection

# Import routers
from app.api import bookings

# Create FastAPI app
app = FastAPI(
    title="Airbnb Clone - Owner Service",
    description="Owner Management Service (Bookings & Properties)",
    version="1.0.0",
    redirect_slashes=True
)

# CORS is handled by the gateway (Nginx), so we don't need it here
# This prevents duplicate CORS headers which browsers reject
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=settings.CORS_ORIGINS,
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# Include routers
app.include_router(bookings.router)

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
    
    await close_mongodb_connection()

# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "Owner Service",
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

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "detail": "Internal server error",
            "message": str(exc) if settings.HOST == "localhost" else "An error occurred"
        }
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8004,  # Owner Service on port 8004
        reload=True
    )
