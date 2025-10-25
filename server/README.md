# Airbnb Clone Backend

## Overview
FastAPI backend for the Airbnb Clone application with authentication, property management, bookings, and AI concierge features.

## Features
- **Authentication**: JWT-based authentication with login/signup
- **User Management**: Separate flows for travelers and property owners
- **Property Management**: CRUD operations for properties with search functionality
- **Booking System**: Create, manage, and track bookings
- **Favorites**: Save and manage favorite properties
- **File Upload**: Image upload for properties and user avatars
- **AI Concierge**: Travel recommendations and itinerary planning

## Tech Stack
- **Framework**: FastAPI
- **Database**: MySQL with SQLAlchemy ORM
- **Authentication**: JWT tokens with python-jose
- **File Upload**: Python-multipart with Pillow for image processing
- **AI Integration**: Mock implementation (ready for OpenAI integration)

## Installation

### Prerequisites
- Python 3.8+
- MySQL 5.7+ or 8.0+
- pip package manager

### Setup Steps

1. **Install dependencies**:
```bash
cd backend
pip install -r requirements.txt
```

2. **Configure environment variables**:
```bash
cp env.example .env
# Edit .env file with your database credentials and settings
```

3. **Set up MySQL database**:
```sql
CREATE DATABASE airbnb_db;
```

4. **Initialize database with sample data**:
```bash
python init_db.py
```

5. **Run the server**:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## API Documentation

Once the server is running, you can access:
- **Interactive API docs**: http://localhost:8000/docs
- **Alternative API docs**: http://localhost:8000/redoc

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Properties
- `GET /api/properties/search` - Search properties with filters
- `GET /api/properties/{id}` - Get property details
- `POST /api/properties` - Create property (owners only)
- `PUT /api/properties/{id}` - Update property (owners only)
- `DELETE /api/properties/{id}` - Delete property (owners only)

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - Get user bookings
- `PATCH /api/bookings/{id}` - Update booking status

### User Profiles
- `GET /api/traveler/profile` - Get traveler profile
- `PUT /api/traveler/profile` - Update traveler profile
- `GET /api/owner/profile` - Get owner profile
- `PUT /api/owner/profile` - Update owner profile

### Favorites
- `GET /api/favorites` - Get favorite properties
- `POST /api/favorites/{property_id}` - Add to favorites
- `DELETE /api/favorites/{property_id}` - Remove from favorites

### File Upload
- `POST /api/uploads/image` - Upload single image
- `POST /api/uploads/images` - Upload multiple images
- `DELETE /api/uploads/{filename}` - Delete uploaded file

### AI Concierge
- `POST /agent/concierge` - Get AI travel recommendations
- `POST /agent/concierge/chat` - Chat with AI concierge

## Sample Users

After running `init_db.py`, you can use these credentials:

**Travelers:**
- Email: `john.traveler@example.com` / Password: `password123`
- Email: `jane.explorer@example.com` / Password: `password123`

**Property Owners:**
- Email: `alice.owner@example.com` / Password: `password123`
- Email: `bob.host@example.com` / Password: `password123`

## Project Structure
```
backend/
├── app/
│   ├── api/           # API routes
│   ├── models/        # Database models
│   ├── schemas/       # Pydantic schemas
│   ├── utils/         # Utility functions
│   ├── agent/         # AI concierge
│   ├── config.py      # Configuration
│   ├── database.py    # Database setup
│   └── main.py        # FastAPI app
├── uploads/           # Uploaded files
├── requirements.txt   # Dependencies
├── init_db.py        # Database initialization
└── README.md         # Documentation
```

## Development Tips

1. **Database Migrations**: For production, consider using Alembic for database migrations
2. **Environment Variables**: Never commit `.env` file with real credentials
3. **File Uploads**: Configure proper file size limits and validation
4. **CORS**: Update `CORS_ORIGINS` in config for production domains
5. **Security**: Change `SECRET_KEY` in production environment

## Testing

Run the API tests:
```bash
pytest tests/
```

## Deployment

For production deployment:
1. Use a production database (not SQLite)
2. Set secure environment variables
3. Use a process manager like Gunicorn
4. Set up proper logging
5. Configure SSL/HTTPS
6. Use a reverse proxy (Nginx/Apache)

## Integration with Frontend

The backend is configured to work with the frontend on `http://localhost:3000`. CORS is enabled for seamless integration.

## Support

For issues or questions, please check the documentation or create an issue in the repository.
