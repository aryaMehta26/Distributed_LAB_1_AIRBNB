# Redux Slices Testing Guide

This guide will help you test all the Redux slices we've created: `propertySlice`, `bookingSlice`, and `favoritesSlice`.

## Prerequisites

1. **Backend Server Running**
   ```bash
   cd server
   MONGODB_URL="mongodb://localhost:27017" \
   MONGODB_USER="admin" \
   MONGODB_PASSWORD="password123" \
   MONGODB_DB_NAME="airbnb_db" \
   python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

2. **Frontend Server Running**
   ```bash
   cd client
   npm run dev
   ```

3. **MongoDB Running**
   ```bash
   cd server
   docker-compose up mongodb -d
   ```

4. **Redux DevTools Extension Installed**
   - Chrome: [Redux DevTools Extension](https://chrome.google.com/webstore/detail/redux-devtools/lmhkpmbekcpmknklioeibfkpmmfibljd)
   - Firefox: [Redux DevTools Extension](https://addons.mozilla.org/en-US/firefox/addon/reduxdevtools/)

## Testing Methods

### Method 1: Using the Test Page (Recommended)

1. **Navigate to Test Page**
   - Open your browser and go to: `http://localhost:5173/test-redux`
   - Or click on the test page link if available

2. **Open Redux DevTools**
   - Press `F12` to open browser DevTools
   - Click on the "Redux" tab (or install the extension if not visible)
   - You should see the Redux store state

3. **Test Authentication First** (if not logged in)
   - Go to `/login` and login with:
     - Email: `john.traveler@example.com`
     - Password: `password123`
   - Or use any other demo credentials from the login page

4. **Test Property Slice**

   **a. Search Properties**
   - In the "Search Properties" section:
     - Enter a location (e.g., "San Francisco" or leave empty)
     - Enter a type (e.g., "Apartment" or leave empty)
     - Click "Search"
   - **Expected Results:**
     - Toast notification: "Found X properties"
     - Redux DevTools: `property/searchProperties/pending` → `property/searchProperties/fulfilled`
     - State: `property.searchResults` should contain an array
     - Console: Should log search results

   **b. Get Property by ID**
   - First, get a property ID from search results or use a known ID
   - Enter the property ID in the "Get Property by ID" field
   - Click "Get Property"
   - **Expected Results:**
     - Toast notification: "Property fetched successfully"
     - Redux DevTools: `property/getProperty/pending` → `property/getProperty/fulfilled`
     - State: `property.currentProperty` should contain property details
     - Console: Should log property object

   **c. Get Owner Properties**
   - Enter an owner ID (e.g., from a property's `owner_id` field)
   - Click "Get Properties"
   - **Expected Results:**
     - Toast notification: "Found X properties"
     - Redux DevTools: `property/getOwnerProperties/pending` → `property/getOwnerProperties/fulfilled`
     - State: `property.ownerProperties` should contain an array

5. **Test Booking Slice**

   **a. Fetch Traveler Bookings**
   - Make sure you're logged in as a traveler
   - Click "Fetch Traveler Bookings"
   - **Expected Results:**
     - Toast notification: "Found X bookings"
     - Redux DevTools: `booking/fetchTravelerBookings/pending` → `booking/fetchTravelerBookings/fulfilled`
     - State: `booking.travelerBookings` should contain an array
     - Bookings list should appear below

   **b. Fetch Owner Bookings**
   - Make sure you're logged in as an owner
   - Click "Fetch Owner Bookings"
   - **Expected Results:**
     - Toast notification: "Found X bookings"
     - Redux DevTools: `booking/fetchOwnerBookings/pending` → `booking/fetchOwnerBookings/fulfilled`
     - State: `booking.ownerBookings` should contain an array

   **c. Create Booking**
   - Fill in the booking form:
     - Property ID: (use a property ID from search results)
     - Start Date: (future date)
     - End Date: (future date after start date)
     - Guests: (number)
   - Click "Create Booking"
   - **Expected Results:**
     - Toast notification: "Booking created successfully!"
     - Redux DevTools: `booking/createBooking/pending` → `booking/createBooking/fulfilled`
     - Bookings list should refresh automatically

   **d. Update Booking Status**
   - If you have pending bookings, you'll see "Accept" or "Cancel" buttons
   - Click "Accept" or "Cancel" to update booking status
   - **Expected Results:**
     - Toast notification: "Booking accepted/cancelled successfully"
     - Redux DevTools: `booking/updateBookingStatus/pending` → `booking/updateBookingStatus/fulfilled`
     - Booking status should update in the list

6. **Test Favorites Slice**

   **a. Fetch Favorites**
   - Make sure you're logged in
   - Click "Fetch Favorites"
   - **Expected Results:**
     - Toast notification: "Found X favorites"
     - Redux DevTools: `favorites/fetchFavorites/pending` → `favorites/fetchFavorites/fulfilled`
     - State: `favorites.favorites` should contain an array

   **b. Toggle Favorite**
   - Enter a property ID
   - Click "Toggle Favorite"
   - **Expected Results:**
     - Toast notification: "Added to favorites" or "Removed from favorites"
     - Redux DevTools: `favorites/toggleFavorite/pending` → `favorites/toggleFavorite/fulfilled`
     - Favorites list should update

### Method 2: Using Browser Console

1. **Open Browser Console**
   - Press `F12` → Console tab

2. **Access Redux Store**
   ```javascript
   // Get the store (if exposed)
   window.__REDUX_DEVTOOLS_EXTENSION__?.connect()
   
   // Or use the store directly from the component
   // You can dispatch actions from the test page
   ```

3. **Test Actions Manually**
   - Use the test page buttons, but watch the console for detailed logs
   - Check Network tab to see API calls

### Method 3: Using Redux DevTools Directly

1. **Open Redux DevTools**
   - Press `F12` → Redux tab

2. **Watch Actions**
   - Every button click on the test page dispatches an action
   - Watch the action flow: `pending` → `fulfilled` or `rejected`

3. **Inspect State**
   - Click on any action to see the state at that point
   - Use "Diff" tab to see what changed
   - Use "State" tab to see current state

4. **Time Travel**
   - Click on previous actions to see state at that point
   - Use "Jump" to replay actions

## Testing Checklist

### Property Slice ✅
- [ ] Search properties with filters
- [ ] Search properties without filters
- [ ] Get property by ID (valid ID)
- [ ] Get property by ID (invalid ID - should show error)
- [ ] Get owner properties (valid owner ID)
- [ ] Get owner properties (invalid owner ID - should show error)

### Booking Slice ✅
- [ ] Fetch traveler bookings (logged in as traveler)
- [ ] Fetch owner bookings (logged in as owner)
- [ ] Create booking (valid data)
- [ ] Create booking (invalid data - should show error)
- [ ] Update booking status to ACCEPTED
- [ ] Update booking status to CANCELLED
- [ ] Update booking status (invalid booking ID - should show error)

### Favorites Slice ✅
- [ ] Fetch favorites (logged in)
- [ ] Fetch favorites (not logged in - should show error)
- [ ] Add favorite (valid property ID)
- [ ] Remove favorite (valid property ID)
- [ ] Toggle favorite (add then remove)
- [ ] Toggle favorite (invalid property ID - should show error)

## Common Issues & Solutions

### Issue: "Please login first" error
**Solution:** Make sure you're logged in before testing bookings/favorites

### Issue: API calls failing with 401
**Solution:** 
- Check if token is in localStorage: `localStorage.getItem('token')`
- Try logging out and logging back in
- Check Redux state: `state.auth.token` should exist

### Issue: Redux DevTools not showing
**Solution:**
- Install the Redux DevTools browser extension
- Make sure `devTools: true` in store configuration
- Check if you're in production mode (DevTools disabled in production)

### Issue: Actions not dispatching
**Solution:**
- Check browser console for errors
- Verify the store is properly configured
- Make sure components are wrapped in Redux Provider

### Issue: State not updating
**Solution:**
- Check Redux DevTools to see if actions are being dispatched
- Verify reducers are handling actions correctly
- Check for errors in the console

## Expected Redux State Structure

```javascript
{
  auth: {
    user: { id, email, name, role, ... },
    token: "jwt_token_here",
    isAuthenticated: true,
    role: "TRAVELER" | "OWNER",
    loading: false,
    error: null,
    ready: true
  },
  property: {
    searchResults: [...],
    currentProperty: {...},
    ownerProperties: [...],
    searchLoading: false,
    propertyLoading: false,
    ownerPropertiesLoading: false,
    searchError: null,
    propertyError: null,
    ownerPropertiesError: null
  },
  booking: {
    travelerBookings: [...],
    ownerBookings: [...],
    travelerBookingsLoading: false,
    ownerBookingsLoading: false,
    createBookingLoading: false,
    updateBookingLoading: false,
    // ... error states
  },
  favorites: {
    favorites: [...],
    favoritesLoading: false,
    toggleFavoriteLoading: false,
    favoritesError: null,
    toggleFavoriteError: null
  }
}
```

## Next Steps

After testing all slices:
1. ✅ Verify all actions work correctly
2. ✅ Check error handling
3. ✅ Verify state updates correctly
4. ✅ Test edge cases (invalid IDs, not logged in, etc.)
5. ✅ Take screenshots of Redux DevTools for documentation

## Screenshots to Capture

For your report, capture:
1. Redux DevTools showing all slices in state
2. Action flow for a successful property search
3. Action flow for creating a booking
4. Action flow for toggling a favorite
5. Error states (when testing invalid inputs)

Happy Testing! 🚀

