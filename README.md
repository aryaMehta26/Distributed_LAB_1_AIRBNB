# Airbnb Prototype + Agentic AI

Airbnb-style booking platform with two personas—**Traveler** and **Owner (Host)**—built with **React** (frontend), **Node.js/Express + MySQL** (backend), and an **AI Concierge** using **Python FastAPI + LangChain**. Includes session auth, property search & booking, dashboards, and an AI trip planner that uses live/local context.  
_Built to satisfy the Lab 1 spec._ :contentReference[oaicite:1]{index=1}

## Key Features
### Traveler
- Signup/Login/Logout (bcrypt + express-session)
- Profile w/ avatar upload & editable details (city, country dropdown, state abbr., languages, etc.)
- Search properties by location, dates, guests; view details & amenities
- Booking flow (Pending → Accepted/Cancelled) + history & favorites
- **AI Concierge** button (bottom-right) opens right-side panel; free-text asks (e.g., “vegan, two kids, no long hikes”)

### Owner (Host)
- Signup/Login/Logout
- Profile management
- Post & manage properties (location, photos, pricing, amenities, availability)
- Booking management (Accept/Cancel) with date blocking/unblocking
- Owner dashboard (recent requests & past bookings)

## Tech Stack
- **Frontend:** React, Axios/Fetch, TailwindCSS or Bootstrap, responsive & accessible
- **Backend:** Node.js, Express.js, MySQL, express-session, bcrypt
- **AI Service:** Python FastAPI, LangChain, (optional) Tavily search; returns JSON itinerary (day-by-day plan, activity cards, restaurants by dietary needs, packing checklist)
- **API Docs:** Swagger UI _or_ Postman collection :contentReference[oaicite:2]{index=2}

## Monorepo Structure (suggested)
```

/client        # React app (Vite or CRA)
/src
/server        # Node/Express REST API
/src
/agent         # FastAPI + LangChain AI concierge
/docs          # Swagger config or Postman collection

```

## Environment Variables
### `/server` (Node/Express)
```

PORT=4000
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=yourpassword
MYSQL_DB=airbnb
SESSION_SECRET=changeme

```

### `/agent` (FastAPI)
```

PORT=8000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=airbnb
OPENAI_API_KEY=your_key_here
TAVILY_API_KEY=optional_if_used

```

### `/client` (React)
```

VITE_API_BASE_URL=[http://localhost:4000](http://localhost:4000)
VITE_AGENT_API_URL=[http://localhost:8000](http://localhost:8000)

````

## Scripts (example)
```bash
# in /server
npm i && npm run dev

# in /agent
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# in /client
npm i && npm run dev
````

## Core Data Model (minimal)

* **users**(id, role: TRAVELER|OWNER, name, email, password_hash, phone, about, city, state, country, languages, gender, avatar_url)
* **properties**(id, owner_id, name, type, location, description, photos, amenities, price, bedrooms, bathrooms, availability)
* **bookings**(id, property_id, traveler_id, start_date, end_date, guests, status: PENDING|ACCEPTED|CANCELLED, created_at)
* **favorites**(traveler_id, property_id)
  *Status flow & date blocking per Accepted bookings.* 

## API (high-level)

* Auth: `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout`
* Traveler: profile CRUD, favorites, bookings list
* Owner: property CRUD, booking requests Accept/Cancel
* Search: `/api/properties/search?location=&start=&end=&guests=`
* Agent: `POST /agent/concierge` → `{ itinerary, activities, restaurants, packing_list }` 

## UI Notes

* Fully responsive, semantic HTML, alt text, keyboard navigation
* Floating **AI** button (bottom-right) opens right-side drawer/panel in dashboard UI 

## API Documentation

Provide **Swagger UI** for REST endpoints *or* include a **Postman collection** under `/docs`. 

## Submission/Repo Hygiene

* Meaningful commit messages
* No `node_modules` in VCS; include `package.json`/`package-lock.json`
* Add **README** (this file) with run instructions
* Invite reviewers as required by the assignment 

```

Want me to tailor the README to your exact stack (Vite vs CRA, specific ports, or DB schema SQL)?
```
