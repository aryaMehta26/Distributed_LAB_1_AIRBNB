# 🧪 Complete Testing Checklist for Airbnb App

## 🎯 What to Test (Backend + Frontend Integration)

---

## 📋 **PHASE 1: Authentication Testing**

### ✅ **1. Sign Up as Traveler**
- [ ] Go to http://localhost:3000
- [ ] Click "Sign Up"
- [ ] Fill form:
  - Name: "Test Traveler"
  - Email: "test@example.com"
  - Password: "test123"
  - Role: TRAVELER
  - City, State, Country
  - Languages
- [ ] Click Submit
- [ ] Should redirect to login or dashboard

**Backend Check:** 
```sql
SELECT * FROM users WHERE email='test@example.com';
```

---

### ✅ **2. Login as Traveler**
- [ ] Go to Login page
- [ ] Email: `john.traveler@example.com`
- [ ] Password: `password123`
- [ ] Click Login
- [ ] Should redirect to traveler dashboard

**Backend Check:** 
- Backend terminal should show: `INFO: POST /api/auth/login`
- Should return 200 OK

---

### ✅ **3. Login as Owner**
- [ ] Logout
- [ ] Login with:
  - Email: `alice.owner@example.com`
  - Password: `password123`
- [ ] Should redirect to owner dashboard

---

## 📋 **PHASE 2: Property Testing**

### ✅ **4. Browse Properties (Public)**
- [ ] Go to Properties page
- [ ] Should see list of 5 properties
- [ ] Properties show:
  - Name
  - Location
  - Price
  - Image
  - Bedrooms/Bathrooms
  - Rating

**Properties you should see:**
1. Luxury Downtown Apartment - San Francisco, CA - $250
2. Cozy Beach House - Malibu, CA - $450
3. Modern Studio in Art District - Miami, FL - $120
4. Penthouse with Rooftop Pool - Miami Beach, FL - $800
5. Mountain Cabin Retreat - Lake Tahoe, CA - $300

---

### ✅ **5. Search Properties by Location**
- [ ] Enter location: "San Francisco"
- [ ] Click Search
- [ ] Should filter to only SF properties
- [ ] Try "Miami" - should show Miami properties
- [ ] Try "Malibu" - should show beach house

**Backend Check:**
```
INFO: GET /api/properties/search?location=San+Francisco
```

---

### ✅ **6. Filter by Price**
- [ ] Set min price: $200
- [ ] Set max price: $500
- [ ] Should show properties in that range
- [ ] Try different ranges

---

### ✅ **7. Filter by Guests**
- [ ] Select 4 guests
- [ ] Should show properties with max_guests >= 4
- [ ] Try 8 guests - should show penthouse

---

### ✅ **8. View Property Details**
- [ ] Click on any property
- [ ] Should show:
  - All photos
  - Full description
  - Amenities list
  - Price per night
  - Bedrooms/Bathrooms count
  - Host information
  - Booking form

---

### ✅ **9. Add Property (OWNER ONLY)**

**Login as Owner first!**

- [ ] Go to Owner Dashboard
- [ ] Click "Add New Property" or "Create Property"
- [ ] Fill form:
  - **Name:** "Test Property by Arya"
  - **Type:** Select (Apartment, House, etc.)
  - **Location:** "Mumbai, Maharashtra, India"
  - **Description:** "Beautiful property for testing"
  - **Price:** 150
  - **Bedrooms:** 2
  - **Bathrooms:** 1
  - **Max Guests:** 4
  - **Amenities:** WiFi, Kitchen, AC, etc.
  - **Photos:** Upload or paste URLs
- [ ] Submit
- [ ] Should show success message
- [ ] Property should appear in your property list

**Backend Check:**
```sql
SELECT * FROM properties WHERE name LIKE '%Arya%';
```

Should show your new property!

---

### ✅ **10. Edit Property (OWNER)**
- [ ] Go to your properties
- [ ] Click Edit on "Test Property by Arya"
- [ ] Change price to $175
- [ ] Change description
- [ ] Save
- [ ] Should update successfully

**Backend Check:**
```sql
SELECT price, description FROM properties WHERE name LIKE '%Arya%';
```

---

### ✅ **11. Delete Property (OWNER)**
- [ ] Click Delete on a property
- [ ] Confirm deletion
- [ ] Property removed from list

---

## 📋 **PHASE 3: Booking Testing**

### ✅ **12. Create Booking (TRAVELER)**

**Login as Traveler**

- [ ] Go to Properties
- [ ] Click on "Luxury Downtown Apartment"
- [ ] Booking form should show
- [ ] **Select Dates:**
  - Check-in: Select future date (e.g., Nov 1, 2025)
  - Check-out: Select date after check-in (e.g., Nov 5, 2025)
- [ ] **Select Guests:** 2
- [ ] Price should calculate: $250 × 4 nights = $1000
- [ ] Click "Book Now" or "Confirm Booking"
- [ ] Should create booking with status: PENDING

**Backend Check:**
```sql
SELECT * FROM bookings ORDER BY id DESC LIMIT 1;
```

Should show your new booking!

---

### ✅ **13. View Traveler Bookings**
- [ ] Go to Traveler Dashboard or "My Trips"
- [ ] Should see list of bookings
- [ ] Each booking shows:
  - Property name
  - Dates
  - Status (PENDING/ACCEPTED/CANCELLED)
  - Total price
  - Property photo

---

### ✅ **14. Accept Booking (OWNER)**

**Login as Owner (alice.owner@example.com)**

- [ ] Go to Owner Dashboard
- [ ] Should see booking requests
- [ ] Find the booking you just created
- [ ] Click "Accept"
- [ ] Status should change to ACCEPTED

**Backend Check:**
```sql
SELECT status FROM bookings WHERE id=<booking_id>;
```

Should show: ACCEPTED

---

### ✅ **15. Decline Booking (OWNER)**
- [ ] Create another booking as traveler
- [ ] Login as owner
- [ ] Click "Decline" on that booking
- [ ] Status changes to CANCELLED

---

### ✅ **16. Cancel Booking (TRAVELER)**
- [ ] Login as traveler
- [ ] Go to your bookings
- [ ] Click "Cancel" on a PENDING booking
- [ ] Status changes to CANCELLED

---

## 📋 **PHASE 4: Profile Testing**

### ✅ **17. View Traveler Profile**
- [ ] Login as traveler
- [ ] Go to Profile page
- [ ] Should show all info:
  - Name, Email, Phone
  - City, State, Country
  - Languages
  - About/Bio
  - Avatar

---

### ✅ **18. Update Traveler Profile**
- [ ] Click Edit Profile
- [ ] Change:
  - Phone number
  - About text
  - Add language
  - Update city
- [ ] Save
- [ ] Should update successfully

**Backend Check:**
```sql
SELECT phone, about, city FROM users WHERE email='john.traveler@example.com';
```

---

### ✅ **19. Upload Avatar**
- [ ] Click "Upload Avatar" or profile photo
- [ ] Select image file
- [ ] Upload
- [ ] Avatar should update

**Backend Check:**
```sql
SELECT avatar_url FROM users WHERE email='john.traveler@example.com';
```

---

## 📋 **PHASE 5: Favorites Testing**

### ✅ **20. Add to Favorites**
- [ ] Login as traveler
- [ ] Browse properties
- [ ] Click heart icon on a property
- [ ] Should add to favorites

**Backend Check:**
```sql
SELECT * FROM favorites;
```

---

### ✅ **21. View Favorites**
- [ ] Go to "Favorites" or "Wishlist" page
- [ ] Should show all favorited properties
- [ ] Can click to view details

---

### ✅ **22. Remove from Favorites**
- [ ] Click heart icon again (or remove button)
- [ ] Property removed from favorites

---

## 📋 **PHASE 6: File Upload Testing**

### ✅ **23. Upload Property Photos**
- [ ] Login as owner
- [ ] Create or edit property
- [ ] Upload photo (JPG, PNG, etc.)
- [ ] Should show uploaded photo
- [ ] Can upload multiple photos

**Backend Check:**
Check `/Users/aryaaa/Desktop/LAB 1 /server/uploads/` folder
Should have uploaded images!

---

## 📋 **PHASE 7: AI Concierge Testing (Optional)**

### ✅ **24. AI Concierge**
- [ ] Click AI Concierge button (floating button)
- [ ] Fill form:
  - Destination: "Paris"
  - Start Date: Future date
  - End Date: Few days later
  - Interests: Culture, Food, Art
- [ ] Submit
- [ ] Should get:
  - Itinerary suggestions
  - Restaurant recommendations
  - Packing list
  - Local tips

---

## 📋 **PHASE 8: Advanced Testing**

### ✅ **25. Date Validation**
- [ ] Try booking with past dates - should fail
- [ ] Try check-out before check-in - should fail
- [ ] Try valid dates - should work

---

### ✅ **26. Guest Capacity**
- [ ] Try booking with more guests than max_guests
- [ ] Should show error
- [ ] Try within capacity - should work

---

### ✅ **27. Owner Can't Book Own Property**
- [ ] Login as owner
- [ ] Try to book your own property
- [ ] Should show error

---

### ✅ **28. Search with Multiple Filters**
- [ ] Location: "California"
- [ ] Guests: 4
- [ ] Price: $200-$500
- [ ] Should filter correctly

---

### ✅ **29. Pagination**
- [ ] If more than 20 properties
- [ ] Should show pagination
- [ ] Can navigate pages

---

## 📊 **Database Verification Commands**

After testing, verify in MySQL:

```sql
USE airbnb_db;

-- Check users created
SELECT COUNT(*) FROM users;
SELECT email, role FROM users;

-- Check properties
SELECT COUNT(*) FROM properties;
SELECT name, location, price FROM properties;

-- Check bookings
SELECT COUNT(*) FROM bookings;
SELECT b.id, p.name, u.name, b.status, b.start_date, b.end_date
FROM bookings b
JOIN properties p ON b.property_id = p.id
JOIN users u ON b.traveler_id = u.id;

-- Check favorites
SELECT COUNT(*) FROM favorites;
SELECT u.name, p.name
FROM favorites f
JOIN users u ON f.traveler_id = u.id
JOIN properties p ON f.property_id = p.id;
```

---

## ✅ **Success Criteria (For PDF Requirements)**

According to your Lab PDF, you need:

### **✅ 1. User Management**
- [x] User registration (TRAVELER/OWNER roles)
- [x] User login
- [x] Session management
- [x] Profile management

### **✅ 2. Property Management**
- [x] Property listing
- [x] Property search (location, price, guests)
- [x] Property details
- [x] Add property (owner)
- [x] Edit property (owner)
- [x] Delete property (owner)

### **✅ 3. Booking System**
- [x] Create booking (traveler)
- [x] View bookings (role-based)
- [x] Accept booking (owner)
- [x] Decline booking (owner)
- [x] Cancel booking (traveler)
- [x] Booking status tracking

### **✅ 4. Additional Features**
- [x] Favorites/Wishlist
- [x] File upload
- [x] Date selection
- [x] Guest selection
- [x] Price calculation
- [x] AI Concierge

### **✅ 5. Technical Requirements**
- [x] MySQL database
- [x] RESTful APIs
- [x] Authentication & Authorization
- [x] CORS configuration
- [x] Error handling
- [x] Data validation

---

## 🎯 **Final Testing Summary**

Test each feature above and mark with ✅

If all work:
- ✅ Your project is COMPLETE!
- ✅ Ready for submission!
- ✅ Meets all PDF requirements!

---

## 📝 **Testing Notes Template**

```
TESTING REPORT - Airbnb Clone
Date: Oct 24, 2025
Tested by: Arya

✅ Authentication: Working
✅ Property Search: Working
✅ Property CRUD: Working
✅ Booking System: Working
✅ Owner Dashboard: Working
✅ Traveler Dashboard: Working
✅ Profiles: Working
✅ Favorites: Working
✅ File Upload: Working
✅ Date Selection: Working
✅ Location Filter: Working
✅ AI Concierge: Working

All features tested and verified!
Ready for submission.
```

---

**Now start the frontend and test everything! એક એક feature check કરજે!** 🧪✅
