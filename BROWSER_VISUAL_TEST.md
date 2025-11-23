# Browser Visual Testing Guide

## Complete E2E Flow Testing in Browser

### Prerequisites
- Backend running: http://localhost:8000
- Frontend running: http://localhost:3000
- MongoDB connected
- Open DevTools (F12) → Console & Network tabs

---

## Test Flow 1: New User Signup & Property Creation

### Step 1: Sign Up New User
1. Open: http://localhost:3000
2. Click "Sign Up"
3. Fill form:
   - Email: `newuser${TIMESTAMP}@example.com` (use unique email)
   - Password: `password123`
   - Name: `New Test User`
   - Role: **Traveler**
4. Click "Sign Up"
5. **Check:**
   - ✅ No console errors
   - ✅ Redirects to login or dashboard
   - ✅ Success message appears

### Step 2: Login as Owner
1. Logout (if logged in)
2. Click "Login"
3. Enter:
   - Email: `alice.owner@example.com`
   - Password: `password123`
4. Click "Login"
5. **Check:**
   - ✅ Login successful
   - ✅ Redirects to owner dashboard

### Step 3: Create New Property
1. Go to "Add Property" or "My Properties" → "Add New"
2. Fill property form:
   - Name: `Beautiful Test Property`
   - Type: `Entire home`
   - Location: `San Francisco, CA`
   - Description: `Amazing property for testing`
   - Price: `150`
   - Bedrooms: `2`
   - Bathrooms: `1`
   - Max Guests: `4`
   - **Upload Images** (or use image URLs):
     - `https://images.unsplash.com/photo-1522708323590-d24dbb6b0267`
     - `https://images.unsplash.com/photo-1568605114967-8130f3a36994`
3. Click "Create Property" or "Submit"
4. **Check:**
   - ✅ Property created successfully
   - ✅ Redirects to property list
   - ✅ **Thumbnail displays correctly** (no broken images)
   - ✅ No console errors
   - ✅ Network tab shows 201 Created

### Step 4: View Property Details
1. Click on the newly created property
2. **Check:**
   - ✅ Property detail page loads
   - ✅ **All images display in gallery** (no broken images)
   - ✅ Property information correct
   - ✅ Booking form visible

---

## Test Flow 2: Booking Creation & Kafka Events

### Step 5: Login as Traveler
1. Logout
2. Login with:
   - Email: `john.traveler@example.com`
   - Password: `password123`

### Step 6: Create Booking
1. Search for properties or browse
2. Click on a property
3. Fill booking form:
   - Select dates (future dates)
   - Enter guests: `2`
4. Click "Book Now" or "Create Booking"
5. **Check:**
   - ✅ Booking created successfully
   - ✅ Success message/toast appears
   - ✅ Network tab shows POST to `/api/bookings` → 201 Created
   - ✅ **Backend logs show Kafka event** (check terminal)

### Step 7: View Kafka Messages (Backend Logs)
**In the terminal where backend is running, you should see:**
```
Published booking_created event to topic booking-events, partition 0, offset X
```

**Or if Kafka is not running:**
```
⚠️  Failed to publish event to Kafka: ...
```

### Step 8: View Bookings
1. Go to "My Trips" or "Dashboard"
2. **Check:**
   - ✅ Booking appears in list
   - ✅ Booking details correct
   - ✅ Status shows (PENDING, ACCEPTED, etc.)

---

## Test Flow 3: Owner Booking Management

### Step 9: Login as Owner
1. Logout
2. Login as: `alice.owner@example.com` / `password123`

### Step 10: View Bookings
1. Go to "Dashboard" or "Bookings"
2. **Check:**
   - ✅ Bookings list loads
   - ✅ Shows bookings for owner's properties
   - ✅ Booking details visible

### Step 11: Accept/Decline Booking
1. Find a PENDING booking
2. Click "Accept" or "Decline"
3. **Check:**
   - ✅ Status updates
   - ✅ Success message
   - ✅ Network tab shows PATCH request → 200 OK
   - ✅ **Kafka event published** (if status change triggers event)

---

## Visual Checks

### Image/Thumbnail Testing
1. **Property List:**
   - ✅ All thumbnails display
   - ✅ No broken image icons
   - ✅ Images load quickly

2. **Property Detail:**
   - ✅ Main image displays
   - ✅ Gallery images all load
   - ✅ No 404 errors in Network tab for images

3. **Network Tab - Image Requests:**
   - Filter by "Img"
   - All should return 200 OK
   - No CORS errors
   - No 404 errors

### Console Checks
- ✅ No CORS errors
- ✅ No 404 errors
- ✅ No 500 errors
- ✅ No JavaScript errors
- ✅ No network errors

---

## Kafka Message Visualization

### Option 1: Backend Logs
Check the terminal where backend is running for:
```
Published booking_created event to topic booking-events
```

### Option 2: Kafka Consumer Script
If Kafka is running:
```bash
./view_kafka_messages.sh
```

### Option 3: Start Kafka and View Messages
```bash
# Start Kafka
docker-compose up -d kafka zookeeper

# Wait 10 seconds, then view messages
./view_kafka_messages.sh
```

---

## Expected Results

### ✅ Success Indicators
- All API calls return 200/201
- Images load correctly
- No console errors
- Bookings create successfully
- Kafka events logged (even if Kafka not running, events are attempted)

### ⚠️ Common Issues
- **Images not loading:** Check Network tab for 404 errors
- **CORS errors:** Already fixed, but verify no new issues
- **Kafka not running:** Events are logged but not processed (this is OK for testing)

---

## Quick Test Checklist

- [ ] New user signup works
- [ ] New property creation works
- [ ] Property thumbnails display
- [ ] Property detail images load
- [ ] Booking creation works
- [ ] Bookings appear in traveler's list
- [ ] Bookings appear in owner's list
- [ ] Status updates work
- [ ] Backend logs show Kafka events
- [ ] No console errors
- [ ] No network errors

---

## Test Credentials

**Existing Users:**
- Traveler: `john.traveler@example.com` / `password123`
- Owner: `alice.owner@example.com` / `password123`

**Create New Users:**
- Use unique emails for signup testing
- Test both Traveler and Owner roles

