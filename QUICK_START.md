# 🚀 Quick Start Guide - Backend

## What You Have:
✅ Complete FastAPI Backend
✅ MySQL Database Integration
✅ All Required APIs
✅ Authentication System
✅ File Upload System
✅ AI Concierge (Mock)
✅ Sample Data for Testing

---

## 🏃 Start Your Backend in 3 Steps:

### Step 1: Install MySQL
Make sure MySQL is installed and running on your computer.

### Step 2: Create Database
```sql
CREATE DATABASE airbnb_db;
```

### Step 3: Run the Backend
```bash
cd backend
./run.sh
```

That's it! The script will:
- Create virtual environment
- Install all dependencies from requirements.txt
- Create .env file (you'll need to add your MySQL password)
- Initialize database with sample data
- Start server at http://localhost:8000

---

## 📝 Manual Setup (if run.sh doesn't work):

```bash
cd backend

# 1. Install dependencies
pip install -r requirements.txt

# 2. Copy environment file
cp env.example .env

# 3. Edit .env file with your MySQL credentials
# Change DB_PASSWORD to your MySQL password

# 4. Initialize database with sample data
python init_db.py

# 5. Start the server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

---

## 🧪 Test Your Backend:

### Option 1: Open API Docs
Open browser: http://localhost:8000/docs
- You can test all APIs directly from here!

### Option 2: Run Test Script
```bash
cd backend
python test_api.py
```

### Option 3: Use Sample Credentials
**Travelers:**
- Email: `john.traveler@example.com`
- Password: `password123`

**Owners:**
- Email: `alice.owner@example.com`
- Password: `password123`

---

## 📚 What Each File Does:

```
backend/
├── app/
│   ├── api/           # All your API endpoints
│   │   ├── auth.py         ← Login/Signup
│   │   ├── properties.py   ← Property CRUD & Search
│   │   ├── bookings.py     ← Booking Management
│   │   ├── users.py        ← User Profiles
│   │   ├── favorites.py    ← Favorites System
│   │   └── uploads.py      ← File Upload
│   │
│   ├── models/        # Database tables
│   │   ├── user.py         ← User table
│   │   ├── property.py     ← Property table
│   │   ├── booking.py      ← Booking table
│   │   └── favorite.py     ← Favorite table
│   │
│   ├── schemas/       # Request/Response validation
│   ├── utils/         # Auth utilities
│   ├── agent/         # AI Concierge
│   ├── config.py      # Settings
│   ├── database.py    # Database connection
│   └── main.py        # Main FastAPI app
│
├── requirements.txt   # All dependencies
├── init_db.py        # Creates tables + sample data
├── run.sh            # Startup script
└── test_api.py       # Test your APIs
```

---

## ✅ Your Backend Provides:

1. **Authentication**: JWT tokens, login/signup, session management
2. **Properties**: Full CRUD, search with filters
3. **Bookings**: Create, manage, accept/decline
4. **Users**: Separate traveler and owner profiles
5. **Favorites**: Add/remove favorites
6. **Uploads**: Image upload with optimization
7. **AI**: Mock travel recommendations (ready for real AI)

---

## 🔗 For Your Friend (Frontend Developer):

Tell Nakshatra to use this API base URL:
```javascript
const API_URL = "http://localhost:8000"
```

All endpoints are documented at:
http://localhost:8000/docs

---

## 🆘 Troubleshooting:

**Problem: Can't connect to database**
```
Solution: Check MySQL is running and password in .env is correct
```

**Problem: Module not found error**
```
Solution: Make sure you ran: pip install -r requirements.txt
```

**Problem: Port 8000 already in use**
```
Solution: Change port in command:
uvicorn app.main:app --reload --port 8001
```

---

## 📱 Next Steps:

1. ✅ Start backend server
2. ✅ Test APIs at http://localhost:8000/docs
3. ✅ Share API URL with Nakshatra
4. ✅ Nakshatra connects frontend to your APIs
5. ✅ Test together!

---

**Your backend is 100% complete and ready to use!** 🎉
