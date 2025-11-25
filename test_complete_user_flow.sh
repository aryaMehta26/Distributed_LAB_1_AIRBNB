#!/bin/bash

# Complete User Flow Test Script
# This script helps you verify the entire application flow

echo "========================================="
echo "Lab 2 - Complete User Flow Test"
echo "========================================="
echo ""

# Check if services are running
echo "1. Checking if all services are running..."
if ! curl -s http://localhost:8000/health > /dev/null 2>&1; then
    echo "❌ Services not running. Starting Docker Compose..."
    docker-compose up -d
    echo "⏳ Waiting 30 seconds for services to start..."
    sleep 30
else
    echo "✅ Services are running"
fi
echo ""

# Open required URLs
echo "2. Opening application URLs..."
echo ""
echo "Opening in browser:"
echo "  - Frontend: http://localhost:3000"
echo "  - Kafka UI: http://localhost:8080"
echo ""

# Open URLs (macOS)
open http://localhost:3000
sleep 2
open http://localhost:8080

echo "========================================="
echo "Manual Testing Checklist"
echo "========================================="
echo ""
echo "Follow these steps in the browser:"
echo ""
echo "STEP 1: Register Traveler"
echo "  [ ] Click 'Sign Up'"
echo "  [ ] Select 'Traveler' role"
echo "  [ ] Fill in details (email: traveler@test.com, password: test123)"
echo "  [ ] Submit and verify login"
echo ""
echo "STEP 2: Register Owner"
echo "  [ ] Logout"
echo "  [ ] Click 'Sign Up'"
echo "  [ ] Select 'Owner' role"
echo "  [ ] Fill in details (email: owner@test.com, password: test123)"
echo "  [ ] Submit and verify login"
echo ""
echo "STEP 3: Create Property (as Owner)"
echo "  [ ] Go to 'My Properties' or 'Add Property'"
echo "  [ ] Fill in property details"
echo "  [ ] Upload images (optional)"
echo "  [ ] Submit and verify property created"
echo ""
echo "STEP 4: Search & Book (as Traveler)"
echo "  [ ] Logout and login as Traveler"
echo "  [ ] Search for properties"
echo "  [ ] Click on the property you created"
echo "  [ ] Select dates and book"
echo "  [ ] Verify booking confirmation"
echo ""
echo "STEP 5: Check Kafka UI"
echo "  [ ] Switch to Kafka UI tab (http://localhost:8080)"
echo "  [ ] Click 'Topics' in sidebar"
echo "  [ ] Click 'booking-events'"
echo "  [ ] Click 'Messages' tab"
echo "  [ ] Verify you see the booking_created event"
echo ""
echo "STEP 6: Owner Dashboard"
echo "  [ ] Logout and login as Owner"
echo "  [ ] Go to 'Bookings' or 'Dashboard'"
echo "  [ ] Verify you see the booking request"
echo "  [ ] Click 'Accept' or 'Reject'"
echo "  [ ] Verify status updated"
echo ""
echo "STEP 7: Traveler Dashboard"
echo "  [ ] Logout and login as Traveler"
echo "  [ ] Go to 'My Bookings' or 'Dashboard'"
echo "  [ ] Verify booking status is updated"
echo ""
echo "STEP 8: Test Favorites"
echo "  [ ] As Traveler, browse properties"
echo "  [ ] Click 'Add to Favorites' (heart icon)"
echo "  [ ] Go to 'Favorites' page"
echo "  [ ] Verify property appears"
echo ""
echo "STEP 9: Redux DevTools"
echo "  [ ] Press F12 to open DevTools"
echo "  [ ] Click 'Redux' tab"
echo "  [ ] Verify you see state (auth, property, booking, favorites)"
echo "  [ ] Take screenshot"
echo ""
echo "========================================="
echo "Service Health Check"
echo "========================================="
echo ""

# Check each service
echo "Checking service health..."
echo ""

services=(
    "Gateway:8000"
    "Auth:8001"
    "Property:8002"
    "Booking:8003"
    "Owner:8004"
    "Agent:8005"
)

for service in "${services[@]}"; do
    name="${service%%:*}"
    port="${service##*:}"
    if curl -s http://localhost:${port}/health > /dev/null 2>&1; then
        echo "✅ $name service (port $port)"
    else
        echo "⚠️  $name service (port $port) - may not have /health endpoint"
    fi
done

echo ""
echo "✅ Frontend: http://localhost:3000"
echo "✅ Kafka UI: http://localhost:8080"
echo ""

echo "========================================="
echo "MongoDB Collections Check"
echo "========================================="
echo ""

# Check MongoDB collections
echo "Checking MongoDB collections..."
docker exec lab1-mongo-1 mongosh airbnb_db --eval "db.getCollectionNames()" --quiet 2>/dev/null || echo "MongoDB check skipped"

echo ""
echo "========================================="
echo "Ready for Testing!"
echo "========================================="
echo ""
echo "Browser tabs should be open. Follow the checklist above."
echo ""
echo "When done, take screenshots of:"
echo "  - Application pages (login, search, booking, dashboards)"
echo "  - Kafka UI showing messages"
echo "  - Redux DevTools"
echo ""
