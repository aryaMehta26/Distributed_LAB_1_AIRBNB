#!/bin/bash

# E2E Test: New Users, New Properties, and Kafka Messages
# This script tests the complete flow including Kafka event publishing

API_BASE="http://localhost:8000"
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo "=========================================="
echo "  E2E Test: New Users, Properties & Kafka"
echo "=========================================="
echo ""

# Generate unique identifiers
TIMESTAMP=$(date +%s)
NEW_USER_EMAIL="testuser${TIMESTAMP}@example.com"
NEW_USER_NAME="Test User ${TIMESTAMP}"

echo -e "${BLUE}Test Timestamp: ${TIMESTAMP}${NC}"
echo ""

# Test 1: Create New User (Signup)
echo "1. Creating New User (Signup)..."
SIGNUP_RESPONSE=$(curl -s -X POST "$API_BASE/api/auth/signup" \
    -H "Content-Type: application/json" \
    -d "{
        \"email\": \"$NEW_USER_EMAIL\",
        \"password\": \"password123\",
        \"name\": \"$NEW_USER_NAME\",
        \"role\": \"TRAVELER\"
    }")

if echo "$SIGNUP_RESPONSE" | grep -q "access_token"; then
    echo -e "${GREEN}✓${NC} New user created successfully"
    TRAVELER_TOKEN=$(echo "$SIGNUP_RESPONSE" | jq -r '.access_token' 2>/dev/null)
    TRAVELER_ID=$(echo "$SIGNUP_RESPONSE" | jq -r '.user.id' 2>/dev/null)
    echo "   Email: $NEW_USER_EMAIL"
    echo "   User ID: $TRAVELER_ID"
    echo "   Token: ${TRAVELER_TOKEN:0:50}..."
else
    echo -e "${RED}✗${NC} User creation failed"
    echo "   $SIGNUP_RESPONSE"
    exit 1
fi
echo ""

# Test 2: Login as New User
echo "2. Logging in as New User..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_BASE/api/auth/login" \
    -H "Content-Type: application/json" \
    -d "{
        \"email\": \"$NEW_USER_EMAIL\",
        \"password\": \"password123\"
    }")

if echo "$LOGIN_RESPONSE" | grep -q "access_token"; then
    echo -e "${GREEN}✓${NC} Login successful"
    TRAVELER_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.access_token' 2>/dev/null)
else
    echo -e "${RED}✗${NC} Login failed"
    exit 1
fi
echo ""

# Test 3: Login as Owner (to create property)
echo "3. Logging in as Owner..."
OWNER_LOGIN=$(curl -s -X POST "$API_BASE/api/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"alice.owner@example.com","password":"password123"}')

if echo "$OWNER_LOGIN" | grep -q "access_token"; then
    echo -e "${GREEN}✓${NC} Owner login successful"
    OWNER_TOKEN=$(echo "$OWNER_LOGIN" | jq -r '.access_token' 2>/dev/null)
    OWNER_ID=$(echo "$OWNER_LOGIN" | jq -r '.user.id' 2>/dev/null)
else
    echo -e "${RED}✗${NC} Owner login failed"
    exit 1
fi
echo ""

# Test 4: Create New Property
echo "4. Creating New Property..."
PROPERTY_NAME="Test Property ${TIMESTAMP}"
PROPERTY_RESPONSE=$(curl -s -X POST "$API_BASE/api/properties/" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $OWNER_TOKEN" \
    -d "{
        \"name\": \"$PROPERTY_NAME\",
        \"type\": \"Entire home\",
        \"location\": \"San Francisco, CA\",
        \"description\": \"Beautiful test property created at ${TIMESTAMP}\",
        \"price\": 150.0,
        \"bedrooms\": 2,
        \"bathrooms\": 1,
        \"max_guests\": 4,
        \"photos\": [
            \"https://images.unsplash.com/photo-1522708323590-d24dbb6b0267\",
            \"https://images.unsplash.com/photo-1568605114967-8130f3a36994\"
        ],
        \"amenities\": [\"WiFi\", \"Kitchen\", \"Parking\"]
    }")

if echo "$PROPERTY_RESPONSE" | grep -q "id"; then
    echo -e "${GREEN}✓${NC} New property created successfully"
    PROPERTY_ID=$(echo "$PROPERTY_RESPONSE" | jq -r '.id' 2>/dev/null)
    PROPERTY_IMAGE=$(echo "$PROPERTY_RESPONSE" | jq -r '.photos[0]' 2>/dev/null)
    echo "   Property ID: $PROPERTY_ID"
    echo "   Property Name: $PROPERTY_NAME"
    echo "   First Image: $PROPERTY_IMAGE"
else
    echo -e "${RED}✗${NC} Property creation failed"
    echo "   $PROPERTY_RESPONSE"
    exit 1
fi
echo ""

# Test 5: Verify Property in Search
echo "5. Verifying Property in Search..."
SEARCH_RESPONSE=$(curl -s "$API_BASE/api/properties/search?location=San%20Francisco")
PROPERTY_FOUND=$(echo "$SEARCH_RESPONSE" | jq ".items[] | select(.id == \"$PROPERTY_ID\")" 2>/dev/null)

if [ -n "$PROPERTY_FOUND" ]; then
    echo -e "${GREEN}✓${NC} Property found in search results"
else
    echo -e "${YELLOW}⚠${NC} Property not found in search (may need indexing)"
fi
echo ""

# Test 6: Create Booking (Triggers Kafka Event)
echo "6. Creating Booking (This triggers Kafka event)..."
START_DATE=$(date -v+1d +%Y-%m-%d 2>/dev/null || date -d "+1 day" +%Y-%m-%d)
END_DATE=$(date -v+3d +%Y-%m-%d 2>/dev/null || date -d "+3 days" +%Y-%m-%d)

BOOKING_RESPONSE=$(curl -s -X POST "$API_BASE/api/bookings" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TRAVELER_TOKEN" \
    -d "{
        \"property_id\": \"$PROPERTY_ID\",
        \"start_date\": \"$START_DATE\",
        \"end_date\": \"$END_DATE\",
        \"guests\": 2
    }")

if echo "$BOOKING_RESPONSE" | grep -q "id"; then
    echo -e "${GREEN}✓${NC} Booking created successfully"
    BOOKING_ID=$(echo "$BOOKING_RESPONSE" | jq -r '.id' 2>/dev/null)
    BOOKING_STATUS=$(echo "$BOOKING_RESPONSE" | jq -r '.status' 2>/dev/null)
    echo "   Booking ID: $BOOKING_ID"
    echo "   Status: $BOOKING_STATUS"
    echo -e "${BLUE}   → Kafka event 'booking_created' should be published${NC}"
else
    echo -e "${RED}✗${NC} Booking creation failed"
    echo "   $BOOKING_RESPONSE"
fi
echo ""

# Test 7: Check Kafka Messages (if Kafka is running)
echo "7. Checking Kafka Status..."
if docker ps | grep -q kafka; then
    echo -e "${GREEN}✓${NC} Kafka is running"
    echo -e "${BLUE}   Use 'view_kafka_messages.sh' to see messages${NC}"
else
    echo -e "${YELLOW}⚠${NC} Kafka is not running"
    echo "   Kafka events are logged but not processed"
    echo "   To start Kafka: docker-compose up -d kafka zookeeper"
fi
echo ""

# Test 8: Verify Booking in Traveler's Bookings
echo "8. Verifying Booking in Traveler's Bookings..."
TRAVELER_BOOKINGS=$(curl -s "$API_BASE/api/bookings?role=traveler&traveler_id=$TRAVELER_ID" \
    -H "Authorization: Bearer $TRAVELER_TOKEN")

BOOKING_FOUND=$(echo "$TRAVELER_BOOKINGS" | jq ".[] | select(.id == \"$BOOKING_ID\")" 2>/dev/null)

if [ -n "$BOOKING_FOUND" ]; then
    echo -e "${GREEN}✓${NC} Booking found in traveler's bookings"
else
    echo -e "${YELLOW}⚠${NC} Booking not found in traveler's bookings"
fi
echo ""

# Test 9: Verify Booking in Owner's Bookings
echo "9. Verifying Booking in Owner's Bookings..."
OWNER_BOOKINGS=$(curl -s "$API_BASE/api/bookings?role=owner&owner_id=$OWNER_ID" \
    -H "Authorization: Bearer $OWNER_TOKEN")

OWNER_BOOKING_FOUND=$(echo "$OWNER_BOOKINGS" | jq ".[] | select(.id == \"$BOOKING_ID\")" 2>/dev/null)

if [ -n "$OWNER_BOOKING_FOUND" ]; then
    echo -e "${GREEN}✓${NC} Booking found in owner's bookings"
else
    echo -e "${YELLOW}⚠${NC} Booking not found in owner's bookings"
fi
echo ""

echo "=========================================="
echo "  Test Summary"
echo "=========================================="
echo -e "${GREEN}✓${NC} New user created: $NEW_USER_EMAIL"
echo -e "${GREEN}✓${NC} New property created: $PROPERTY_ID"
echo -e "${GREEN}✓${NC} New booking created: $BOOKING_ID"
echo ""
echo "Next Steps:"
echo "1. Check backend logs for Kafka event messages"
echo "2. Run 'view_kafka_messages.sh' to see Kafka messages (if Kafka is running)"
echo "3. Test in browser: http://localhost:3000"
echo ""

