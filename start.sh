#!/bin/bash

# Quick Start Script for Airbnb Clone
# Copy these commands to 3 separate terminals

echo "=========================================="
echo "  🚀 AIRBNB CLONE - START COMMANDS"
echo "=========================================="
echo ""
echo "TERMINAL 1 - Backend (FastAPI):"
echo "----------------------------------------"
echo 'cd "/Users/aryaaa/Desktop/LAB 1 /server" && source venv/bin/activate && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000'
echo ""
echo "TERMINAL 2 - Frontend (React):"
echo "----------------------------------------"
echo 'cd "/Users/aryaaa/Desktop/LAB 1 /client" && npm run dev'
echo ""
echo "TERMINAL 3 - Agent (AI Concierge):"
echo "----------------------------------------"
echo 'cd "/Users/aryaaa/Desktop/LAB 1 /agent" && python -m uvicorn src.main:app --reload --port 8001'
echo ""
echo "=========================================="
echo "  ✅ After starting, access:"
echo "  Frontend: http://localhost:3000"
echo "  Backend API: http://localhost:8000"
echo "  API Docs: http://localhost:8000/docs"
echo "  Agent API: http://localhost:8001"
echo "=========================================="

