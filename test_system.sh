#!/bin/bash

# System Testing Script for Airbnb Clone
# Tests: CORS, Thumbnails, API Endpoints, E2E Flow

echo "=========================================="
echo "  Airbnb Clone System Testing"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
BACKEND_URL="http://localhost:8000"
FRONTEND_URL="http://localhost:3000"
FRONTEND_ORIGIN="http://localhost:3000"

# Test counter
PASSED=0
FAILED=0

# Function to print test result
test_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ PASSED${NC}: $2"
        ((PASSED++))
    else
        echo -e "${RED}✗ FAILED${NC}: $2"
        ((FAILED++))
    fi
}

# Function to check if service is running
check_service() {
    if curl -s "$1" > /dev/null 2>&1; then
        return 0
    else
        return 1
    fi
}

echo "1. Checking Services..."
echo "----------------------"

# Check Backend
if check_service "$BACKEND_URL/health"; then
    test_result 0 "Backend is running on port 8000"
    BACKEND_STATUS=$(curl -s "$BACKEND_URL/health" | jq -r '.status' 2>/dev/null || echo "unknown")
    echo "   Backend status: $BACKEND_STATUS"
else
    test_result 1 "Backend is NOT running on port 8000"
    echo "   Please start the backend: cd server && python3 -m uvicorn app.main:app --reload"
fi

# Check Frontend
if check_service "$FRONTEND_URL"; then
    test_result 0 "Frontend is running on port 3000"
else
    test_result 1 "Frontend is NOT running on port 3000"
    echo "   Please start the frontend: cd client && npm run dev"
fi

echo ""
echo "2. Testing CORS Configuration..."
echo "--------------------------------"

# Test CORS preflight request
CORS_TEST=$(curl -s -o /dev/null -w "%{http_code}" \
    -H "Origin: $FRONTEND_ORIGIN" \
    -H "Access-Control-Request-Method: POST" \
    -H "Access-Control-Request-Headers: Content-Type" \
    -X OPTIONS \
    "$BACKEND_URL/api/auth/login")

if [ "$CORS_TEST" = "200" ] || [ "$CORS_TEST" = "204" ]; then
    test_result 0 "CORS preflight request accepted"
else
    test_result 1 "CORS preflight request failed (HTTP $CORS_TEST)"
fi

# Test CORS headers in actual request
CORS_HEADERS=$(curl -s -I \
    -H "Origin: $FRONTEND_ORIGIN" \
    "$BACKEND_URL/health" | grep -i "access-control")

if [ -n "$CORS_HEADERS" ]; then
    test_result 0 "CORS headers present in response"
    echo "   CORS Headers: $CORS_HEADERS"
else
    test_result 1 "CORS headers missing in response"
fi

echo ""
echo "3. Testing API Endpoints..."
echo "---------------------------"

# Test Health Endpoint
HEALTH_RESPONSE=$(curl -s "$BACKEND_URL/health")
if echo "$HEALTH_RESPONSE" | grep -q "status"; then
    test_result 0 "Health endpoint responding"
else
    test_result 1 "Health endpoint not responding correctly"
fi

# Test Properties Search (public endpoint)
SEARCH_RESPONSE=$(curl -s "$BACKEND_URL/api/properties/search?location=San%20Francisco")
if echo "$SEARCH_RESPONSE" | grep -q "items"; then
    test_result 0 "Properties search endpoint working"
    ITEM_COUNT=$(echo "$SEARCH_RESPONSE" | jq '.items | length' 2>/dev/null || echo "0")
    echo "   Found $ITEM_COUNT properties"
else
    test_result 1 "Properties search endpoint failed"
    echo "   Response: $SEARCH_RESPONSE"
fi

# Test Authentication Endpoint (should fail without credentials, but endpoint should exist)
AUTH_TEST=$(curl -s -o /dev/null -w "%{http_code}" \
    -X POST \
    -H "Content-Type: application/json" \
    -d '{"email":"test@test.com","password":"wrong"}' \
    "$BACKEND_URL/api/auth/login")

if [ "$AUTH_TEST" = "401" ] || [ "$AUTH_TEST" = "422" ] || [ "$AUTH_TEST" = "400" ]; then
    test_result 0 "Authentication endpoint exists (returned $AUTH_TEST as expected)"
else
    test_result 1 "Authentication endpoint issue (HTTP $AUTH_TEST)"
fi

echo ""
echo "4. Testing Image/Thumbnail URLs..."
echo "----------------------------------"

# Get a property to test images
PROPERTY_DATA=$(curl -s "$BACKEND_URL/api/properties/search" | jq '.items[0]' 2>/dev/null)

if [ -n "$PROPERTY_DATA" ] && [ "$PROPERTY_DATA" != "null" ]; then
    PROPERTY_ID=$(echo "$PROPERTY_DATA" | jq -r '.id' 2>/dev/null)
    IMAGE_URL=$(echo "$PROPERTY_DATA" | jq -r '.image' 2>/dev/null)
    
    if [ -n "$PROPERTY_ID" ] && [ "$PROPERTY_ID" != "null" ]; then
        test_result 0 "Found property for testing (ID: $PROPERTY_ID)"
        
        # Test property detail endpoint
        PROPERTY_DETAIL=$(curl -s "$BACKEND_URL/api/properties/$PROPERTY_ID")
        if echo "$PROPERTY_DETAIL" | grep -q "photos"; then
            test_result 0 "Property detail endpoint working"
            
            # Check photos array
            PHOTOS_COUNT=$(echo "$PROPERTY_DETAIL" | jq '.photos | length' 2>/dev/null || echo "0")
            echo "   Property has $PHOTOS_COUNT photos"
            
            # Test first photo URL
            FIRST_PHOTO=$(echo "$PROPERTY_DETAIL" | jq -r '.photos[0]' 2>/dev/null)
            if [ -n "$FIRST_PHOTO" ] && [ "$FIRST_PHOTO" != "null" ]; then
                echo "   First photo URL: $FIRST_PHOTO"
                
                # Check if it's a relative path
                if [[ "$FIRST_PHOTO" == /uploads/* ]]; then
                    echo "   Photo is relative path, testing full URL..."
                    FULL_URL="$BACKEND_URL$FIRST_PHOTO"
                    IMAGE_TEST=$(curl -s -o /dev/null -w "%{http_code}" "$FULL_URL")
                    if [ "$IMAGE_TEST" = "200" ]; then
                        test_result 0 "Image accessible at $FULL_URL"
                    else
                        test_result 1 "Image NOT accessible (HTTP $IMAGE_TEST) at $FULL_URL"
                    fi
                elif [[ "$FIRST_PHOTO" == http* ]]; then
                    test_result 0 "Photo is absolute URL (external)"
                else
                    test_result 1 "Photo URL format unclear: $FIRST_PHOTO"
                fi
            else
                test_result 1 "No photos found in property"
            fi
        else
            test_result 1 "Property detail endpoint failed"
        fi
    else
        test_result 1 "No properties found in database"
    fi
else
    test_result 1 "Could not fetch properties for testing"
fi

echo ""
echo "5. Testing Static File Serving..."
echo "---------------------------------"

# Check if uploads directory exists
if [ -d "server/uploads" ]; then
    test_result 0 "Uploads directory exists"
    
    # Count files in uploads
    UPLOAD_COUNT=$(find server/uploads -type f 2>/dev/null | wc -l | tr -d ' ')
    echo "   Found $UPLOAD_COUNT files in uploads directory"
    
    # Test if we can access a file (if any exist)
    if [ "$UPLOAD_COUNT" -gt 0 ]; then
        FIRST_FILE=$(find server/uploads -type f | head -1)
        FILE_NAME=$(basename "$FIRST_FILE")
        STATIC_TEST=$(curl -s -o /dev/null -w "%{http_code}" "$BACKEND_URL/uploads/$FILE_NAME")
        if [ "$STATIC_TEST" = "200" ]; then
            test_result 0 "Static file serving working for $FILE_NAME"
        else
            test_result 1 "Static file serving failed (HTTP $STATIC_TEST) for $FILE_NAME"
        fi
    fi
else
    test_result 1 "Uploads directory does not exist"
fi

echo ""
echo "6. Summary..."
echo "------------"
echo -e "Total Tests: $((PASSED + FAILED))"
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}All tests passed! ✓${NC}"
    exit 0
else
    echo -e "${YELLOW}Some tests failed. Please review the issues above.${NC}"
    exit 1
fi

