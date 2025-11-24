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
    title="Airbnb Clone - Booking Service",
    description="Booking Management Service (Traveler)",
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

# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "Booking Service",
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

# Startup / shutdown hooks
@app.on_event("startup")
async def startup_event():
    """Start Kafka booking status consumer so traveler state stays in sync."""
    try:
        from app.utils.kafka_consumer import get_booking_status_consumer

        consumer = get_booking_status_consumer()
        consumer.start()
        print("✅ Booking status consumer started")
    except Exception as exc:
        print(f"⚠️ Failed to start booking status consumer: {exc}")
        print("   Continuing without Kafka status sync.")


@app.on_event("shutdown")
async def shutdown_event():
    try:
        from app.utils.kafka_consumer import get_booking_status_consumer

        consumer = get_booking_status_consumer()
        consumer.stop()
    except Exception:
        pass
    await close_mongodb_connection()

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
        port=8003,  # Booking Service on port 8003
        reload=True
    )
