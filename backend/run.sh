#!/bin/bash

# Backend startup script

echo "🚀 Starting Airbnb Clone Backend..."

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "🔧 Activating virtual environment..."
source venv/bin/activate

# Install/upgrade dependencies
echo "📚 Installing dependencies..."
pip install -r requirements.txt

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found. Creating from example..."
    cp env.example .env
    echo "📝 Please edit .env file with your database credentials before proceeding."
    echo "Press Enter to continue after editing .env file..."
    read
fi

# Create uploads directory if it doesn't exist
mkdir -p uploads

# Ask if user wants to initialize database
echo "Do you want to initialize the database with sample data? (y/n)"
read -r response
if [[ "$response" =~ ^[Yy]$ ]]; then
    echo "🗄️  Initializing database..."
    python init_db.py
fi

# Start the server
echo "🎉 Starting FastAPI server..."
echo "📚 API Documentation will be available at: http://localhost:8000/docs"
echo "🌐 Server running at: http://localhost:8000"
echo ""
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
