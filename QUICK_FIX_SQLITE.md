# 🚀 QUICK FIX: Use SQLite (No MySQL Hassle!)

## Problem:
- MySQL authentication issues
- JWT token validation failing
- Reserve button not working
- Time running out (submission tomorrow!)

## Solution:
Use SQLite database - works instantly, no password issues!

## Steps:

### 1. Update Database Configuration

Edit: `server/app/config.py`

Change line 7 from:
```python
DATABASE_URL = os.getenv("DATABASE_URL", "mysql+pymysql://root:password@localhost:3306/airbnb_db")
```

To:
```python
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./airbnb.db")
```

### 2. Restart Backend

```bash
cd server
source venv/bin/activate
python init_db.py
uvicorn app.main:app --reload --port 8000
```

### 3. Clear Browser and Login Fresh

```javascript
localStorage.clear()
location.href = '/login'
```

Login: john.traveler@example.com / password123

### 4. Try Reserve!

Should work instantly!

## Why SQLite?
- ✅ No password issues
- ✅ No connection errors  
- ✅ Works out of the box
- ✅ Perfect for demo/submission
- ✅ Can switch to MySQL later

## Time Left:
Less than 24 hours to submission - SQLite gets you working NOW!


