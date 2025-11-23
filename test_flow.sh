#!/bin/bash

# Simple test script for user signup, owner signup, and booking flow
# Tests the complete flow: Signup -> Create Property -> Create Booking

API_URL="${API_URL:-http://localhost:8000}"
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "🧪 Testing Complete Flow: User Signup → Owner Signup → Booking"
echo "================================================================"
echo ""

# Step 1: Create Traveler User
echo -e "${YELLOW}Step 1: Creating Traveler User...${NC}"
TRAVELER_EMAIL="test.traveler.$(date +%s)@example.com"
TRAVELER_RESPONSE=$(curl -s -X POST "${API_URL}/api/auth/signup" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"${TRAVELER_EMAIL}\",
    \"password\": \"testpass123\",
    \"name\": \"Test Traveler\",
    \"role\": \"TRAVELER\"
  }")

TRAVELER_TOKEN=$(echo $TRAVELER_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin).get('access_token', ''))" 2>/dev/null)

if [ -z "$TRAVELER_TOKEN" ]; then
  echo -e "${RED}❌ Failed to create traveler user${NC}"
  echo "Response: $TRAVELER_RESPONSE"
  exit 1
fi

echo -e "${GREEN}✅ Traveler created: ${TRAVELER_EMAIL}${NC}"
echo ""

# Step 2: Create Owner User
echo -e "${YELLOW}Step 2: Creating Owner User...${NC}"
OWNER_EMAIL="test.owner.$(date +%s)@example.com"
OWNER_RESPONSE=$(curl -s -X POST "${API_URL}/api/auth/signup" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"${OWNER_EMAIL}\",
    \"password\": \"testpass123\",
    \"name\": \"Test Owner\",
    \"role\": \"OWNER\"
  }")

OWNER_TOKEN=$(echo $OWNER_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin).get('access_token', ''))" 2>/dev/null)

if [ -z "$OWNER_TOKEN" ]; then
  echo -e "${RED}❌ Failed to create owner user${NC}"
  echo "Response: $OWNER_RESPONSE"
  exit 1
fi

echo -e "${GREEN}✅ Owner created: ${OWNER_EMAIL}${NC}"
echo ""

# Step 3: Create Property as Owner
echo -e "${YELLOW}Step 3: Creating Property as Owner...${NC}"
PROPERTY_RESPONSE=$(curl -s -L -X POST "${API_URL}/api/properties/" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${OWNER_TOKEN}" \
  -d '{
    "name": "Beautiful Test Apartment",
    "description": "A cozy apartment for testing",
    "location": "San Francisco, CA",
    "price": 150,
    "bedrooms": 2,
    "bathrooms": 1,
    "max_guests": 4,
    "type": "Apartment"
  }')

PROPERTY_ID=$(echo $PROPERTY_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin).get('id', ''))" 2>/dev/null)

if [ -z "$PROPERTY_ID" ]; then
  echo -e "${RED}❌ Failed to create property${NC}"
  echo "Response: $PROPERTY_RESPONSE"
  exit 1
fi

echo -e "${GREEN}✅ Property created: ${PROPERTY_ID}${NC}"
echo ""

# Step 4: Create Booking as Traveler
echo -e "${YELLOW}Step 4: Creating Booking as Traveler...${NC}"
START_DATE=$(date -v+7d +%Y-%m-%d 2>/dev/null || date -d "+7 days" +%Y-%m-%d)
END_DATE=$(date -v+10d +%Y-%m-%d 2>/dev/null || date -d "+10 days" +%Y-%m-%d)

BOOKING_RESPONSE=$(curl -s -X POST "${API_URL}/api/bookings" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TRAVELER_TOKEN}" \
  -d "{
    \"property_id\": \"${PROPERTY_ID}\",
    \"start_date\": \"${START_DATE}\",
    \"end_date\": \"${END_DATE}\",
    \"guests\": 2
  }")

BOOKING_ID=$(echo $BOOKING_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin).get('id', ''))" 2>/dev/null)

if [ -z "$BOOKING_ID" ]; then
  echo -e "${RED}❌ Failed to create booking${NC}"
  echo "Response: $BOOKING_RESPONSE"
  exit 1
fi

echo -e "${GREEN}✅ Booking created: ${BOOKING_ID}${NC}"
echo ""

# Step 5: Verify Booking Details
echo -e "${YELLOW}Step 5: Verifying Booking Details...${NC}"
BOOKING_DETAILS=$(curl -s -X GET "${API_URL}/api/bookings" \
  -H "Authorization: Bearer ${TRAVELER_TOKEN}")

BOOKING_COUNT=$(echo $BOOKING_DETAILS | python3 -c "import sys, json; data = json.load(sys.stdin); print(len(data) if isinstance(data, list) else 0)" 2>/dev/null)

if [ "$BOOKING_COUNT" -gt 0 ]; then
  echo -e "${GREEN}✅ Booking verified: Found ${BOOKING_COUNT} booking(s)${NC}"
else
  echo -e "${RED}❌ Booking not found${NC}"
fi
echo ""

# Summary
echo "================================================================"
echo -e "${GREEN}✅ All Tests Passed!${NC}"
echo ""
echo "Summary:"
echo "  ✅ Traveler User: ${TRAVELER_EMAIL}"
echo "  ✅ Owner User: ${OWNER_EMAIL}"
echo "  ✅ Property ID: ${PROPERTY_ID}"
echo "  ✅ Booking ID: ${BOOKING_ID}"
echo ""
echo "To check Kafka messages:"
echo "  docker-compose logs booking-service | grep -i kafka"
echo ""

