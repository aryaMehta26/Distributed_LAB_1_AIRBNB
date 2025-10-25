# 🏠 Airbnb Clone - Distributed Systems Lab 1

## Team Members:
- **Arya Mehta** - Backend (FastAPI + MySQL)
- **Nakshatra** - Frontend (React)

---

## 📁 Project Structure:

```
/Distributed_LAB_1_AIRBNB/
│
├── backend/                    # ← Arya's work
│   ├── app/
│   │   ├── api/               # All API endpoints
│   │   ├── models/            # Database models
│   │   ├── schemas/           # Request/Response validation
│   │   └── main.py            # FastAPI application
│   ├── requirements.txt       # Python dependencies
│   ├── init_db.py            # Database setup script
│   └── run.sh                # Quick start script
│
└── frontend/                   # ← Nakshatra's work
    ├── src/
    ├── public/
    └── package.json
```

---

## 🚀 Quick Start:

### Backend (Arya):
```bash
cd backend
./run.sh
```
**Backend will run at:** http://localhost:8000
**API Docs:** http://localhost:8000/docs

### Frontend (Nakshatra):
```bash
cd frontend
npm install
npm start
```
**Frontend will run at:** http://localhost:3000

---

## ✅ What's Implemented:

### Backend Features:
- ✅ User Authentication (JWT tokens)
- ✅ Property Management (CRUD operations)
- ✅ Booking System (Create, Accept, Decline)
- ✅ User Profiles (Traveler & Owner)
- ✅ Favorites System
- ✅ File Upload (Images)
- ✅ Search & Filters
- ✅ AI Concierge (Mock)

### Frontend Features:
- ✅ Airbnb-style UI
- ✅ User Registration & Login
- ✅ Property Browsing & Search
- ✅ Booking Management
- ✅ Owner Dashboard
- ✅ Traveler Dashboard
- ✅ Profile Management
- ✅ Favorites Page

---

## 🔗 API Endpoints:

### Authentication:
- `POST /api/auth/signup` - Register user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Properties:
- `GET /api/properties/search` - Search properties
- `GET /api/properties/{id}` - Get property details
- `POST /api/properties` - Create property (owners)
- `PUT /api/properties/{id}` - Update property (owners)
- `DELETE /api/properties/{id}` - Delete property (owners)

### Bookings:
- `POST /api/bookings` - Create booking (travelers)
- `GET /api/bookings` - Get bookings
- `PATCH /api/bookings/{id}` - Update booking status (owners)

### Profiles:
- `GET /api/traveler/profile` - Get traveler profile
- `PUT /api/traveler/profile` - Update traveler profile
- `GET /api/owner/profile` - Get owner profile
- `PUT /api/owner/profile` - Update owner profile

### Others:
- `POST /api/uploads` - Upload images
- `POST /agent/concierge` - AI travel recommendations

---

## 🧪 Test Credentials:

### Travelers:
- Email: `john.traveler@example.com` / Password: `password123`
- Email: `jane.explorer@example.com` / Password: `password123`

### Owners:
- Email: `alice.owner@example.com` / Password: `password123`
- Email: `bob.host@example.com` / Password: `password123`

---

## 🛠️ Technologies Used:

### Backend:
- **FastAPI** - Web framework
- **MySQL** - Database
- **SQLAlchemy** - ORM
- **JWT** - Authentication
- **Pydantic** - Validation

### Frontend:
- **React** - UI framework
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **MSW** - API mocking (to be removed)

---

## 📚 Documentation:

- **Backend API Docs:** http://localhost:8000/docs (when running)
- **Quick Start Guide:** See `QUICK_START.md`
- **Integration Guide:** See `NAKSHATRA_INTEGRATION.md`
- **Backend Checklist:** See `BACKEND_CHECKLIST.md`

---

## 🔄 Git Workflow:

### Rules to Avoid Conflicts:
1. **Arya:** Only modify files in `/backend` folder
2. **Nakshatra:** Only modify files in `/frontend` folder
3. **Always pull before pushing:**
   ```bash
   git pull origin main
   git add backend/  # or frontend/
   git commit -m "Clear message"
   git push origin main
   ```

---

## 🎯 Integration Steps:

### Step 1: Arya starts backend
```bash
cd backend
./run.sh
```

### Step 2: Nakshatra updates frontend API URL
```javascript
// In frontend config
const API_BASE_URL = "http://localhost:8000"
```

### Step 3: Nakshatra removes MSW
```javascript
// Comment out mock service worker in main.tsx
```

### Step 4: Start frontend
```bash
cd frontend
npm start
```

### Step 5: Test together!
- Try signup/login
- Browse properties
- Create bookings
- Test all features

---

## ✅ Status:

- [x] Backend Complete
- [x] Frontend Complete
- [ ] Integration Testing
- [ ] Deployment

---

## 📞 Support:

**Backend Issues:** Check `backend/README.md`
**Frontend Issues:** Check `frontend/README.md`
**Integration Issues:** Check `NAKSHATRA_INTEGRATION.md`

---

## 🎉 Project Complete!

Both frontend and backend are ready for integration.
No conflicts between team members' work.
Ready for testing and deployment!

---

**GitHub Repo:** https://github.com/aryaMehta26/Distributed_LAB_1_AIRBNB
