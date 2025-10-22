# Airbnb Prototype + Agentic AI

Airbnb-style booking platform with two personas—**Traveler** and **Owner (Host)**—built with **React** (frontend), **Node.js/Express + MySQL** (backend), and an **AI Concierge** using **Python FastAPI + LangChain**. Includes session auth, property search & booking, dashboards, and an AI trip planner that uses live/local context.  
_Built to satisfy the Lab 1 spec._

## Key Features

### Traveler
- Signup/Login/Logout (bcrypt + express-session)
- Profile w/ avatar upload & editable details (city, country dropdown, state abbr., languages, etc.)
- Search properties by location, dates, guests; view details & amenities
- Booking flow (Pending → Accepted/Cancelled) + history & favorites
- **AI Concierge** button (bottom-right) opens right-side panel; free-text asks (e.g., "vegan, two kids, no long hikes")

### Owner (Host)
- Signup/Login/Logout
- Profile management
- Post & manage properties (location, photos, pricing, amenities, availability)
- Booking management (Accept/Cancel) with date blocking/unblocking
- Owner dashboard (recent requests & past bookings)

## Tech Stack
- **Frontend:** React, Vite, TailwindCSS, React Query, React Hook Form, Zod validation
- **Backend:** Node.js, Express.js, MySQL, express-session, bcrypt, Swagger
- **AI Service:** Python FastAPI, Pydantic models, structured responses
- **Testing:** Vitest, React Testing Library, MSW for mocking
- **API Docs:** Swagger UI with interactive testing

## Project Structure

```
Distributed_LAB_1_AIRBNB/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── app/           # App configuration (router, auth, query client)
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── lib/           # API client
│   │   ├── mocks/         # MSW mock service worker
│   │   └── test/          # Test setup
│   ├── package.json
│   └── vite.config.js
├── server/                # Node.js/Express backend
│   ├── src/
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Auth middleware
│   │   ├── config/        # Database config
│   │   └── app.js         # Main server file
│   └── package.json
├── agent/                 # Python FastAPI AI service
│   ├── src/
│   │   ├── main.py        # FastAPI app
│   │   ├── models/        # Data models
│   │   ├── services/      # AI services
│   │   └── utils/         # Utilities
│   └── requirements.txt
├── docs/                  # Documentation
│   └── database_schema.sql
├── scripts/               # Setup scripts
│   ├── setup_database.sql
│   └── README.md
└── package.json           # Root package.json for monorepo
```

## Quick Start

### Prerequisites
- Node.js (v16+)
- Python (v3.8+)
- MySQL (v8.0+)

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd Distributed_LAB_1_AIRBNB

# Install all dependencies
npm run install:all
```

### 2. Database Setup

```bash
# Create database and tables
mysql -u root -p < scripts/setup_database.sql
```

### 3. Environment Configuration

Copy environment files and update with your credentials:

```bash
# Server environment
cp server/env.example server/.env
# Update MYSQL_PASSWORD and SESSION_SECRET

# Agent environment  
cp agent/env.example agent/.env
# Update DB_PASSWORD and API keys

# Client environment
cp client/env.example client/.env
# Update API URLs if needed
```

### 4. Start All Services

```bash
# Start all services concurrently
npm run dev

# Or start individually:
# Backend (port 4000)
cd server && npm run dev

# AI Service (port 8000)  
cd agent && python -m uvicorn src.main:app --reload --port 8000

# Frontend (port 3000)
cd client && npm run dev
```

### 5. Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:4000
- **API Documentation:** http://localhost:4000/api-docs
- **AI Service:** http://localhost:8000
- **AI Service Docs:** http://localhost:8000/docs

## Development Features

### Frontend Development
- **MSW Mocking:** All API calls are mocked during development
- **Hot Reload:** Vite provides fast hot module replacement
- **Type Safety:** Zod schemas for form validation
- **State Management:** React Query for server state
- **Testing:** Vitest with React Testing Library

### Backend Development
- **Session Authentication:** Express-session with bcrypt password hashing
- **API Documentation:** Swagger UI with interactive testing
- **Database Integration:** MySQL with connection pooling
- **CORS Configuration:** Properly configured for frontend integration

### AI Service Development
- **Structured Responses:** Pydantic models for type safety
- **API Documentation:** FastAPI auto-generated docs
- **Mock Responses:** Ready for LangChain integration
- **Health Checks:** Service monitoring endpoints

## Testing

```bash
# Run frontend tests
cd client && npm test

# Run tests in watch mode
cd client && npm run test:watch
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Properties
- `GET /api/properties/search` - Search properties
- `GET /api/properties/:id` - Get property details

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - List bookings
- `PATCH /api/bookings/:id` - Update booking status

### AI Concierge
- `POST /agent/concierge` - Generate travel itinerary

## Database Schema

The application uses MySQL with the following main tables:

- **users**: User accounts (travelers and owners)
- **properties**: Property listings with details
- **bookings**: Booking requests and status
- **favorites**: User's favorite properties

See `docs/database_schema.sql` for complete schema.

## Deployment Notes

- Frontend builds to static files for easy deployment
- Backend requires Node.js runtime
- AI service requires Python runtime
- Database requires MySQL server
- Environment variables must be configured for production

## Contributing

1. Make small, focused commits with descriptive messages
2. Test your changes thoroughly
3. Update documentation as needed
4. Follow the existing code structure and patterns

## License

MIT License - see LICENSE file for details.