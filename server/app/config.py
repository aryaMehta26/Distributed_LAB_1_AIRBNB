import os
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
# Try env.local first, then .env
env_local_path = Path(__file__).parent.parent / 'env.local'
env_path = Path(__file__).parent.parent / '.env'
if env_local_path.exists():
    load_dotenv(env_local_path)
else:
    load_dotenv(env_path)

class Settings:
    # Database - MongoDB
    MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
    MONGODB_DB_NAME = os.getenv("MONGODB_DB_NAME", "airbnb_db")
    MONGODB_USER = os.getenv("MONGODB_USER", "")
    MONGODB_PASSWORD = os.getenv("MONGODB_PASSWORD", "")
    
    # Build MongoDB connection string
    @property
    def MONGODB_CONNECTION_STRING(self):
        from urllib.parse import quote_plus, urlparse
        # If MONGODB_URL already contains credentials, use it as-is
        if '@' in self.MONGODB_URL:
            # URL already has credentials, just append database and authSource
            if '?' in self.MONGODB_URL:
                return f"{self.MONGODB_URL}&authSource=admin"
            else:
                return f"{self.MONGODB_URL}/{self.MONGODB_DB_NAME}?authSource=admin"
        elif self.MONGODB_USER and self.MONGODB_PASSWORD:
            # Extract host and port from MONGODB_URL
            url_parts = self.MONGODB_URL.replace('mongodb://', '').split('/')
            host_port = url_parts[0] if url_parts else 'localhost:27017'
            # Format: mongodb://user:password@host:port/database?authSource=admin
            user = quote_plus(self.MONGODB_USER)
            password = quote_plus(self.MONGODB_PASSWORD)
            return f"mongodb://{user}:{password}@{host_port}/{self.MONGODB_DB_NAME}?authSource=admin"
        else:
            # No authentication
            return f"{self.MONGODB_URL}/{self.MONGODB_DB_NAME}"
    
    # Security
    SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-here-change-this-in-production")
    ALGORITHM = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 10080))  # 7 days
    
    # Server
    HOST = os.getenv("HOST", "0.0.0.0")
    PORT = int(os.getenv("PORT", 8000))
    
    # Frontend
    FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")
    
    # File Upload
    UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
    MAX_FILE_SIZE = int(os.getenv("MAX_FILE_SIZE", 10 * 1024 * 1024))  # 10MB
    
    # OpenAI
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
    
    # CORS
    CORS_ORIGINS = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
    ]

settings = Settings()
