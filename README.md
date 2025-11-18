
# 🏠 Airbnb Clone - Full-Stack Booking Platform

A full-featured Airbnb-style booking platform built with FastAPI and React, featuring an AI-powered concierge service for personalized travel recommendations.

![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=flat&logo=fastapi)
![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat&logo=mysql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [AI Concierge Setup](#ai-concierge-setup)
- [User Roles](#user-roles)
- [Development](#development)

## 🎯 Overview

This is a complete full-stack application that replicates core Airbnb functionality:

- **Travelers** can search properties, make bookings, manage favorites, and get AI-powered travel recommendations
- **Property Owners** can list properties, manage bookings (accept/decline), and handle their listings
- **AI Concierge** provides personalized travel advice, itinerary planning, restaurant suggestions, and activity recommendations using local Ollama LLM

## ✨ Features

### Core Features

- 🔐 **Authentication & Authorization**: JWT-based auth with role-based access (Traveler/Owner)
- 🏡 **Property Management**: Full CRUD operations for properties with image uploads
- 🔍 **Advanced Search**: Filter by location, dates, price, amenities, and property type
- 📅 **Booking System**: Create bookings, manage status (pending/approved/declined), and track history
- ❤️ **Favorites**: Save and manage favorite properties per user
- 📸 **Image Upload**: Support for multiple image formats (JPG, PNG, WebP, AVIF) with preview
- 👤 **User Profiles**: Comprehensive profiles for both travelers and owners with avatar upload
- 💬 **AI Concierge**: Interactive chatbot with memory for travel recommendations and itinerary planning

### Advanced Features

- 🧠 **Chat Memory**: AI Concierge maintains conversation context across multiple interactions
- 🌐 **Real-time Search**: Tavily API integration for up-to-date travel information
- 📱 **Responsive Design**: Mobile-first design with Tailwind CSS
- 🔄 **State Management**: TanStack Query for efficient data fetching and caching
- ✅ **Form Validation**: Zod schemas with React Hook Form for type-safe forms
- 🎨 **Modern UI**: Airbnb-inspired design with smooth animations and transitions

## 🛠️ Tech Stack

### Backend

- **Framework**: FastAPI (Python 3.8+)
- **Database**: MySQL 8.0+ with SQLAlchemy ORM
- **Authentication**: JWT tokens (python-jose)
- **File Upload**: python-multipart with Pillow for image processing
- **AI Integration**: 
  - Ollama (local LLM) for conversational responses
  - Tavily API for real-time travel search
- **API Documentation**: Auto-generated Swagger/OpenAPI docs

### Frontend

- **Framework**: React 18 with Vite
- **Routing**: React Router v6
- **State Management**: TanStack Query (React Query)
- **Forms**: React Hook Form with Zod validation
- **Styling**: Tailwind CSS
- **UI Components**: Lucide React icons
- **Notifications**: Sonner toast notifications
- **HTTP Client**: Axios

### Database

- **MySQL 8.0+** with relational schema
- Automatic migrations via SQLAlchemy

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.8+** with pip
- **Node.js 16+** with npm
- **MySQL 8.0+** (or MySQL 5.7+)
- **Ollama** (for AI Concierge) - [Download](https://ollama.com)
- **Git** (for cloning the repository)

### Optional

- **Tavily API Key** (for enhanced travel search) - [Get one here](https://tavily.com)

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd "LAB 1"
```

### 2. Backend Setup

```bash
# Navigate to server directory
cd server

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp env.example env.local

# Edit env.local with your database credentials
# Required: DATABASE_URL, SECRET_KEY
```

### 3. Database Setup

```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE airbnb_db;
EXIT;

# Initialize database with schema and sample data
python init_db.py
```

### 4. Frontend Setup

```bash
# Navigate to client directory
cd ../client

# Install dependencies
npm install

# Copy environment file (optional, if you need custom API URL)
cp env.example env.local
```

### 5. AI Concierge Setup (Ollama)

```bash
# Install Ollama (if not already installed)
# macOS: Download from https://ollama.com
# Or use: brew install ollama

# Start Ollama service
ollama serve

# In a new terminal, pull a model (recommended: llama3.1 or llama3)
ollama pull llama3.1
```

## ⚙️ Configuration

### Backend Environment Variables (`server/env.local`)

```env
# Database
DATABASE_URL=mysql+pymysql://username:password@localhost:3306/airbnb_db

# Security
SECRET_KEY=your-secret-key-here-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760  # 10MB

# AI Concierge
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1
TAVILY_API_KEY=your-tavily-api-key-optional
```

### Frontend Environment Variables (`client/env.local`)

```env
VITE_API_URL=http://localhost:8000
```

## 🏃 Running the Application

### Option 1: Run Separately

**Terminal 1 - Backend:**
```bash
cd server
source venv/bin/activate  # On Windows: venv\Scripts\activate
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

**Terminal 3 - Ollama (for AI Concierge):**
```bash
ollama serve
```

### Option 2: Using Root Package.json (if configured)

```bash
npm run dev
```

### Access the Application

- **Frontend**: http://localhost:3000 (or http://localhost:5173 if Vite default)
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Alternative API Docs**: http://localhost:8000/redoc

## 📁 Project Structure

```
LAB 1/
├── server/                 # FastAPI backend
│   ├── app/
│   │   ├── api/           # API routes
│   │   │   ├── auth.py      # Authentication endpoints
│   │   │   ├── properties.py # Property CRUD
│   │   │   ├── bookings.py  # Booking management
│   │   │   ├── favorites.py # Favorites management
│   │   │   ├── uploads.py   # File upload handling
│   │   │   └── users.py     # User profile endpoints
│   │   ├── agent/
│   │   │   └── concierge.py # AI Concierge logic
│   │   ├── models/          # SQLAlchemy models
│   │   ├── schemas/         # Pydantic schemas
│   │   ├── utils/           # Utility functions
│   │   ├── config.py        # Configuration
│   │   ├── database.py      # Database setup
│   │   └── main.py          # FastAPI app entry
│   ├── uploads/             # Uploaded files directory
│   ├── init_db.py          # Database initialization
│   ├── requirements.txt    # Python dependencies
│   └── README.md           # Backend docs
│
├── client/                 # React frontend
│   ├── src/
│   │   ├── app/            # App configuration
│   │   │   ├── auth.jsx    # Auth context
│   │   │   ├── router.jsx  # Route definitions
│   │   │   └── queryClient.js # React Query setup
│   │   ├── components/     # Reusable components
│   │   │   ├── AIConcierge/ # AI chat drawer
│   │   │   ├── Forms/      # Form components
│   │   │   ├── Layout/     # Layout components
│   │   │   └── Property/   # Property components
│   │   ├── pages/          # Page components
│   │   │   ├── Traveler/   # Traveler pages
│   │   │   ├── Owner/      # Owner pages
│   │   │   └── Properties/ # Property pages
│   │   ├── lib/            # Utilities
│   │   │   ├── api.js      # API client
│   │   │   ├── upload.js    # Upload helpers
│   │   │   └── validators.ts # Zod schemas
│   │   └── main.jsx        # React entry point
│   ├── package.json        # Node dependencies
│   └── vite.config.js      # Vite configuration
│
└── README.md               # This file
```

## 📚 API Documentation

Once the backend is running, visit:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Key API Endpoints

#### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user info

#### Properties
- `GET /api/properties/search` - Search properties with filters
- `GET /api/properties/{id}` - Get property details
- `POST /api/properties` - Create property (owner only)
- `PUT /api/properties/{id}` - Update property (owner only)
- `DELETE /api/properties/{id}` - Delete property (owner only)

#### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - Get user bookings (filtered by role)
- `PATCH /api/bookings/{id}` - Update booking status

#### Favorites
- `GET /api/favorites` - Get user favorites
- `POST /api/favorites/{property_id}` - Add to favorites
- `DELETE /api/favorites/{property_id}` - Remove from favorites

#### Profiles
- `GET /api/traveler/profile` - Get traveler profile
- `PUT /api/traveler/profile` - Update traveler profile
- `GET /api/owner/profile` - Get owner profile
- `PUT /api/owner/profile` - Update owner profile

#### File Upload
- `POST /api/uploads` - Upload image file

#### AI Concierge
- `POST /agent/concierge/chat` - Chat with AI concierge
- `POST /agent/concierge/advanced` - Get structured recommendations

## 🤖 AI Concierge Setup

The AI Concierge uses Ollama for local LLM inference. Here's how to set it up:

### 1. Install Ollama

**macOS:**
```bash
brew install ollama
# Or download from https://ollama.com
```

**Linux:**
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

### 2. Start Ollama Service

```bash
ollama serve
```

### 3. Pull a Model

```bash
# Recommended models (pick one):
ollama pull llama3.1      # Latest, best performance
ollama pull llama3        # Good balance
ollama pull qwen2.5       # Alternative option
```

### 4. Configure Backend

In `server/env.local`, set:
```env
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1  # Match the model you pulled
```

### 5. Test

Open the AI Concierge drawer in the frontend and ask:
- "Suggest restaurants in Paris"
- "Create a 3-day itinerary for Tokyo"
- "What should I pack for a beach vacation?"

## 👥 User Roles

### Traveler

Travelers can:
- Search and browse properties
- View property details with image galleries
- Make booking requests
- Manage their booking history
- Save properties to favorites
- Update their profile
- Use AI Concierge for travel advice

### Owner

Owners can:
- Create, edit, and delete properties
- Upload multiple property images
- View and manage booking requests (accept/decline)
- Track their property bookings
- Update their profile with avatar
- Save properties to favorites (for research)

## 🔑 Sample User Accounts

After running `init_db.py`, you can use these test accounts:

### Travelers
- **Email**: `john.traveler@example.com`
- **Password**: `password123`

- **Email**: `jane.explorer@example.com`
- **Password**: `password123`

### Owners
- **Email**: `alice.owner@example.com`
- **Password**: `password123`

- **Email**: `bob.host@example.com`
- **Password**: `password123`

## 🧪 Development

### Running Tests

**Backend:**
```bash
cd server
pytest
```

**Frontend:**
```bash
cd client
npm test
```

### Code Style

- **Backend**: Follow PEP 8 Python style guide
- **Frontend**: ESLint and Prettier recommended

### Database Migrations

For production, consider using Alembic:
```bash
pip install alembic
alembic init alembic
```

### Debugging

- **Backend logs**: Check terminal output or configure logging in `app/logging_config.py`
- **Frontend**: Use React DevTools and browser console
- **API**: Use Swagger UI at `/docs` for interactive testing

## 🚢 Production Deployment

### Checklist

1. **Security**
   - Change `SECRET_KEY` to a strong random string
   - Use environment variables for all sensitive data
   - Enable HTTPS
   - Configure CORS for production domain only

2. **Database**
   - Use production MySQL with proper backups
   - Set up connection pooling
   - Enable query logging for monitoring

3. **File Uploads**
   - Use cloud storage (S3, Cloudinary) instead of local storage
   - Implement CDN for images
   - Set proper file size limits

4. **Performance**
   - Enable gzip compression
   - Use a reverse proxy (Nginx)
   - Set up Redis for caching (if needed)
   - Optimize database queries with indexes

5. **Process Management**
   - Use Gunicorn/Uvicorn workers for production
   - Set up process manager (systemd, PM2)
   - Configure proper logging and monitoring

6. **Frontend**
   - Build production bundle: `npm run build`
   - Serve static files via Nginx
   - Configure environment variables for production API URL

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- FastAPI for the excellent framework
- React team for the amazing library
- Ollama for local LLM capabilities
- Tavily for travel search API
- Airbnb for design inspiration

## 📞 Support

For issues, questions, or contributions:
- Open an issue on GitHub
- Check the API documentation at `/docs`
- Review the code comments for implementation details

---

**Built with ❤️ for learning and demonstration purposes**


