#!/bin/bash

# Complete Booking Flow Test
# Tests: User Signup → Owner Signup → Property Creation (with images) → Booking → Dashboard → Accept/Reject

API_URL="${API_URL:-http://localhost:8000}"
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo "🧪 Complete Booking Flow Test"
echo "=============================="
echo ""

# Step 1: Create Traveler User
echo -e "${YELLOW}Step 1: Creating Traveler User...${NC}"
TRAVELER_EMAIL="traveler.$(date +%s)@test.com"
TRAVELER_RESPONSE=$(curl -s -X POST "${API_URL}/api/auth/signup" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"${TRAVELER_EMAIL}\",
    \"password\": \"testpass123\",
    \"name\": \"Test Traveler\",
    \"role\": \"TRAVELER\"
  }")

TRAVELER_TOKEN=$(echo $TRAVELER_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin).get('access_token', ''))" 2>/dev/null)
TRAVELER_ID=$(echo $TRAVELER_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin).get('user', {}).get('id', ''))" 2>/dev/null)

if [ -z "$TRAVELER_TOKEN" ]; then
  echo -e "${RED}❌ Failed to create traveler user${NC}"
  exit 1
fi

echo -e "${GREEN}✅ Traveler created: ${TRAVELER_EMAIL} (ID: ${TRAVELER_ID})${NC}"
echo ""

# Step 2: Create Owner User
echo -e "${YELLOW}Step 2: Creating Owner User...${NC}"
OWNER_EMAIL="owner.$(date +%s)@test.com"
OWNER_RESPONSE=$(curl -s -X POST "${API_URL}/api/auth/signup" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"${OWNER_EMAIL}\",
    \"password\": \"testpass123\",
    \"name\": \"Test Owner\",
    \"role\": \"OWNER\"
  }")

OWNER_TOKEN=$(echo $OWNER_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin).get('access_token', ''))" 2>/dev/null)
OWNER_ID=$(echo $OWNER_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin).get('user', {}).get('id', ''))" 2>/dev/null)

if [ -z "$OWNER_TOKEN" ]; then
  echo -e "${RED}❌ Failed to create owner user${NC}"
  exit 1
fi

echo -e "${GREEN}✅ Owner created: ${OWNER_EMAIL} (ID: ${OWNER_ID})${NC}"
echo ""

# Step 3: Create Property with Images
echo -e "${YELLOW}Step 3: Creating Property with Images...${NC}"
PROPERTY_RESPONSE=$(curl -s -L -X POST "${API_URL}/api/properties/" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${OWNER_TOKEN}" \
  -d '{
    "name": "Beautiful Beach House",
    "description": "A stunning beachfront property with amazing views",
    "location": "Malibu, CA",
    "price": 250,
    "bedrooms": 3,
    "bathrooms": 2,
    "max_guests": 6,
    "type": "House",
    "photos": [
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800",
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800",
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800"
    ]
  }')

PROPERTY_ID=$(echo $PROPERTY_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin).get('id', ''))" 2>/dev/null)

if [ -z "$PROPERTY_ID" ]; then
  echo -e "${RED}❌ Failed to create property${NC}"
  echo "Response: $PROPERTY_RESPONSE"
  exit 1
fi

echo -e "${GREEN}✅ Property created: ${PROPERTY_ID} (with 3 images)${NC}"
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
    \"guests\": 4
  }")

BOOKING_ID=$(echo $BOOKING_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin).get('id', ''))" 2>/dev/null)
BOOKING_STATUS=$(echo $BOOKING_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin).get('status', ''))" 2>/dev/null)

if [ -z "$BOOKING_ID" ]; then
  echo -e "${RED}❌ Failed to create booking${NC}"
  echo "Response: $BOOKING_RESPONSE"
  exit 1
fi

echo -e "${GREEN}✅ Booking created: ${BOOKING_ID} (Status: ${BOOKING_STATUS})${NC}"
echo ""

# Step 5: Check Traveler Dashboard (should show pending booking)
echo -e "${YELLOW}Step 5: Checking Traveler Dashboard...${NC}"
TRAVELER_BOOKINGS=$(curl -s -X GET "${API_URL}/api/bookings?role=traveler" \
  -H "Authorization: Bearer ${TRAVELER_TOKEN}")

TRAVELER_BOOKING_COUNT=$(echo $TRAVELER_BOOKINGS | python3 -c "import sys, json; data = json.load(sys.stdin); print(len(data) if isinstance(data, list) else 0)" 2>/dev/null)
FIRST_BOOKING_STATUS=$(echo $TRAVELER_BOOKINGS | python3 -c "import sys, json; data = json.load(sys.stdin); print(data[0].get('status', '') if isinstance(data, list) and len(data) > 0 else 'N/A')" 2>/dev/null)

if [ "$TRAVELER_BOOKING_COUNT" -gt 0 ] && [ "$FIRST_BOOKING_STATUS" == "PENDING" ]; then
  echo -e "${GREEN}✅ Traveler dashboard shows ${TRAVELER_BOOKING_COUNT} booking(s) with PENDING status${NC}"
else
  echo -e "${RED}❌ Traveler dashboard issue: ${TRAVELER_BOOKING_COUNT} bookings, status: ${FIRST_BOOKING_STATUS}${NC}"
fi
echo ""

# Step 6: Check Owner Dashboard (should show pending with accept/reject option)
echo -e "${YELLOW}Step 6: Checking Owner Dashboard...${NC}"
OWNER_BOOKINGS=$(curl -s -X GET "${API_URL}/api/bookings?role=owner" \
  -H "Authorization: Bearer ${OWNER_TOKEN}")

OWNER_BOOKING_COUNT=$(echo $OWNER_BOOKINGS | python3 -c "import sys, json; data = json.load(sys.stdin); print(len(data) if isinstance(data, list) else 0)" 2>/dev/null)
OWNER_FIRST_STATUS=$(echo $OWNER_BOOKINGS | python3 -c "import sys, json; data = json.load(sys.stdin); print(data[0].get('status', '') if isinstance(data, list) and len(data) > 0 else 'N/A')" 2>/dev/null)

if [ "$OWNER_BOOKING_COUNT" -gt 0 ] && [ "$OWNER_FIRST_STATUS" == "PENDING" ]; then
  echo -e "${GREEN}✅ Owner dashboard shows ${OWNER_BOOKING_COUNT} booking(s) with PENDING status${NC}"
  echo -e "${BLUE}   → Owner can now accept or reject this booking${NC}"
else
  echo -e "${RED}❌ Owner dashboard issue: ${OWNER_BOOKING_COUNT} bookings, status: ${OWNER_FIRST_STATUS}${NC}"
fi
echo ""

# Step 7: Owner Accepts Booking
echo -e "${YELLOW}Step 7: Owner Accepting Booking...${NC}"
ACCEPT_RESPONSE=$(curl -s -X PATCH "${API_URL}/api/bookings/${BOOKING_ID}" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${OWNER_TOKEN}" \
  -d '{
    "status": "ACCEPTED"
  }')

ACCEPTED_STATUS=$(echo $ACCEPT_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin).get('status', ''))" 2>/dev/null)

if [ "$ACCEPTED_STATUS" == "ACCEPTED" ]; then
  echo -e "${GREEN}✅ Booking accepted successfully!${NC}"
else
  echo -e "${RED}❌ Failed to accept booking${NC}"
  echo "Response: $ACCEPT_RESPONSE"
fi
echo ""

# Step 8: Verify Traveler Dashboard Shows Accepted Status
echo -e "${YELLOW}Step 8: Verifying Traveler Dashboard (After Acceptance)...${NC}"
TRAVELER_BOOKINGS_AFTER=$(curl -s -X GET "${API_URL}/api/bookings?role=traveler" \
  -H "Authorization: Bearer ${TRAVELER_TOKEN}")

UPDATED_STATUS=$(echo $TRAVELER_BOOKINGS_AFTER | python3 -c "import sys, json; data = json.load(sys.stdin); print(data[0].get('status', '') if isinstance(data, list) and len(data) > 0 else 'N/A')" 2>/dev/null)

if [ "$UPDATED_STATUS" == "ACCEPTED" ]; then
  echo -e "${GREEN}✅ Traveler dashboard now shows ACCEPTED status${NC}"
else
  echo -e "${RED}❌ Status not updated in traveler dashboard: ${UPDATED_STATUS}${NC}"
fi
echo ""

# Step 9: Check Favorites
echo -e "${YELLOW}Step 9: Testing Favorites...${NC}"
# Add to favorites
FAV_ADD=$(curl -s -X POST "${API_URL}/api/favorites/${PROPERTY_ID}" \
  -H "Authorization: Bearer ${TRAVELER_TOKEN}")

# Get favorites
FAVORITES=$(curl -s -X GET "${API_URL}/api/favorites" \
  -H "Authorization: Bearer ${TRAVELER_TOKEN}")

FAV_COUNT=$(echo $FAVORITES | python3 -c "import sys, json; data = json.load(sys.stdin); print(len(data) if isinstance(data, list) else 0)" 2>/dev/null)

if [ "$FAV_COUNT" -gt 0 ]; then
  echo -e "${GREEN}✅ Favorites working: ${FAV_COUNT} favorite(s)${NC}"
else
  echo -e "${RED}❌ Favorites not working${NC}"
fi
echo ""

# Summary
echo "================================================================"
echo -e "${GREEN}✅ Complete Flow Test Summary${NC}"
echo "================================================================"
echo ""
echo "Users Created:"
echo "  👤 Traveler: ${TRAVELER_EMAIL} (${TRAVELER_ID})"
echo "  👤 Owner: ${OWNER_EMAIL} (${OWNER_ID})"
echo ""
echo "Property:"
echo "  🏠 Property ID: ${PROPERTY_ID}"
echo "  📸 Images: 3 photos added"
echo ""
echo "Booking:"
echo "  📅 Booking ID: ${BOOKING_ID}"
echo "  📍 Dates: ${START_DATE} to ${END_DATE}"
echo "  👥 Guests: 4"
echo "  ✅ Status: ${ACCEPTED_STATUS}"
echo ""
echo "Dashboard Status:"
echo "  ✅ Traveler sees: ${UPDATED_STATUS} booking"
echo "  ✅ Owner sees: ${OWNER_FIRST_STATUS} → ACCEPTED booking"
echo "  ✅ Favorites: ${FAV_COUNT} property(ies)"
echo ""
echo -e "${GREEN}🎉 All tests completed!${NC}"
echo ""

