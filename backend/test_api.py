"""
Simple API test script to verify backend is working
Run this after starting the server to test basic functionality
"""

import requests
import json
from datetime import date, timedelta

BASE_URL = "http://localhost:8000"

def test_health():
    """Test health endpoint"""
    print("Testing health endpoint...")
    response = requests.get(f"{BASE_URL}/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}\n")
    return response.status_code == 200

def test_signup():
    """Test user signup"""
    print("Testing user signup...")
    user_data = {
        "email": "test.user@example.com",
        "name": "Test User",
        "role": "TRAVELER",
        "password": "testpass123"
    }
    response = requests.post(f"{BASE_URL}/api/auth/signup", json=user_data)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"User created: {data['user']['name']}")
        return data['access_token']
    else:
        print(f"Error: {response.text}")
        return None

def test_login():
    """Test user login"""
    print("\nTesting user login...")
    credentials = {
        "email": "john.traveler@example.com",
        "password": "password123"
    }
    response = requests.post(f"{BASE_URL}/api/auth/login", json=credentials)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"Logged in as: {data['user']['name']}")
        return data['access_token']
    else:
        print(f"Error: {response.text}")
        return None

def test_property_search(token=None):
    """Test property search"""
    print("\nTesting property search...")
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    params = {
        "location": "San Francisco",
        "guests": 2
    }
    response = requests.get(f"{BASE_URL}/api/properties/search", params=params, headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        properties = response.json()
        print(f"Found {len(properties)} properties")
        if properties:
            print(f"First property: {properties[0]['name']} - ${properties[0]['price']}/night")
    else:
        print(f"Error: {response.text}")

def test_ai_concierge():
    """Test AI concierge"""
    print("\nTesting AI concierge...")
    request_data = {
        "destination": "Paris",
        "start_date": str(date.today() + timedelta(days=30)),
        "end_date": str(date.today() + timedelta(days=33)),
        "interests": ["culture", "food", "art"],
        "budget": "moderate"
    }
    response = requests.post(f"{BASE_URL}/agent/concierge", json=request_data)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"Generated itinerary for {data['destination']}")
        print(f"Number of restaurant recommendations: {len(data['restaurants'])}")
        print(f"Number of local tips: {len(data['local_tips'])}")
    else:
        print(f"Error: {response.text}")

def main():
    print("=" * 50)
    print("AIRBNB CLONE API TEST")
    print("=" * 50)
    print(f"Testing backend at {BASE_URL}")
    print("Make sure the backend server is running!\n")
    
    # Test health check
    if not test_health():
        print("❌ Server is not responding. Please start the backend first.")
        print("Run: cd backend && ./run.sh")
        return
    
    # Test login with existing user
    token = test_login()
    
    # Test property search
    test_property_search(token)
    
    # Test AI concierge
    test_ai_concierge()
    
    print("\n" + "=" * 50)
    print("✅ Basic API tests completed!")
    print("Check http://localhost:8000/docs for full API documentation")
    print("=" * 50)

if __name__ == "__main__":
    main()
