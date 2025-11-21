from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path
import os

# Import configuration
from app.config import settings

# Import database
from app.database import ping_database, close_mongodb_connection

# Import routers
from app.api import properties, uploads, favorites

# Create FastAPI app
app = FastAPI(
    title="Airbnb Clone - Property Service",
    description="Property Management Service",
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
app.include_router(properties.router)
app.include_router(uploads.router)
app.include_router(favorites.router)

# Mount static files for uploads
upload_dir = Path(settings.UPLOAD_DIR)
upload_dir.mkdir(parents=True, exist_ok=True)
# Always mount static files - directory is created above
app.mount("/uploads", StaticFiles(directory=str(upload_dir)), name="uploads")

# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "Property Service",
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
        }
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8002,  # Property Service on port 8002
        reload=True
    )
