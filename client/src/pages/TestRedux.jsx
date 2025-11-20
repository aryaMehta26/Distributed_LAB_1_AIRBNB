import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { searchProperties, getProperty, getOwnerProperties } from "../store/slices/propertySlice";
import { fetchTravelerBookings, fetchOwnerBookings, createBooking, updateBookingStatus } from "../store/slices/bookingSlice";
import { fetchFavorites, toggleFavorite } from "../store/slices/favoritesSlice";
import { toast } from "sonner";

export default function TestRedux() {
  const dispatch = useAppDispatch();
  
  // Selectors - MUST be defined before useEffect
  const auth = useAppSelector((state) => state.auth);
  const property = useAppSelector((state) => state.property);
  const booking = useAppSelector((state) => state.booking);
  const favorites = useAppSelector((state) => state.favorites);
  
  // Debug: Log when component mounts
  useEffect(() => {
    console.log("✅ TestRedux component mounted successfully!");
    console.log("Auth state:", auth);
    console.log("Property state:", property);
  }, [auth, property]);

  // Form states
  const [propertyId, setPropertyId] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [searchParams, setSearchParams] = useState({ location: "", type: "" });
  const [bookingData, setBookingData] = useState({
    property_id: "",
    start_date: "",
    end_date: "",
    guests: "1"
  });

  // Test Property Slice
  const handleSearchProperties = async () => {
    try {
      const result = await dispatch(searchProperties(searchParams)).unwrap();
      toast.success(`Found ${result.data?.items?.length || 0} properties`);
      console.log("Search results:", result);
    } catch (error) {
      toast.error(`Search failed: ${error}`);
      console.error("Search error:", error);
    }
  };

  const handleGetProperty = async () => {
    if (!propertyId) {
      toast.error("Please enter a property ID");
      return;
    }
    try {
      const result = await dispatch(getProperty(propertyId)).unwrap();
      toast.success("Property fetched successfully");
      console.log("Property:", result);
    } catch (error) {
      toast.error(`Failed to fetch property: ${error}`);
      console.error("Get property error:", error);
    }
  };

  const handleGetOwnerProperties = async () => {
    if (!ownerId) {
      toast.error("Please enter an owner ID");
      return;
    }
    try {
      const result = await dispatch(getOwnerProperties(ownerId)).unwrap();
      toast.success(`Found ${Array.isArray(result) ? result.length : 0} properties`);
      console.log("Owner properties:", result);
    } catch (error) {
      toast.error(`Failed to fetch owner properties: ${error}`);
      console.error("Get owner properties error:", error);
    }
  };

  // Test Booking Slice
  const handleFetchTravelerBookings = async () => {
    if (!auth.user?.id) {
      toast.error("Please login first");
      return;
    }
    try {
      const result = await dispatch(fetchTravelerBookings(auth.user.id)).unwrap();
      toast.success(`Found ${Array.isArray(result) ? result.length : 0} bookings`);
      console.log("Traveler bookings:", result);
    } catch (error) {
      toast.error(`Failed to fetch bookings: ${error}`);
      console.error("Fetch traveler bookings error:", error);
    }
  };

  const handleFetchOwnerBookings = async () => {
    if (!auth.user?.id) {
      toast.error("Please login first");
      return;
    }
    try {
      const result = await dispatch(fetchOwnerBookings(auth.user.id)).unwrap();
      toast.success(`Found ${Array.isArray(result) ? result.length : 0} bookings`);
      console.log("Owner bookings:", result);
    } catch (error) {
      toast.error(`Failed to fetch bookings: ${error}`);
      console.error("Fetch owner bookings error:", error);
    }
  };

  const handleCreateBooking = async () => {
    if (!auth.user?.id) {
      toast.error("Please login first");
      return;
    }
    if (!bookingData.property_id || !bookingData.start_date || !bookingData.end_date) {
      toast.error("Please fill in all booking fields");
      return;
    }
    try {
      const result = await dispatch(createBooking({
        ...bookingData,
        traveler_id: auth.user.id
      })).unwrap();
      toast.success("Booking created successfully!");
      console.log("Created booking:", result);
      // Refresh bookings
      if (auth.user.role === "TRAVELER") {
        dispatch(fetchTravelerBookings(auth.user.id));
      }
    } catch (error) {
      // Handle validation errors (array of errors from Pydantic)
      let errorMessage = "Failed to create booking";
      if (Array.isArray(error)) {
        errorMessage = error.map(e => e.msg || e.message || JSON.stringify(e)).join(", ");
      } else if (typeof error === 'string') {
        errorMessage = error;
      } else if (error?.response?.data?.detail) {
        errorMessage = Array.isArray(error.response.data.detail) 
          ? error.response.data.detail.map(e => e.msg || e.message || JSON.stringify(e)).join(", ")
          : error.response.data.detail;
      }
      toast.error(errorMessage);
      console.error("Create booking error:", error);
    }
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      const result = await dispatch(updateBookingStatus({ bookingId, status })).unwrap();
      toast.success(`Booking ${status.toLowerCase()} successfully`);
      console.log("Updated booking:", result);
      // Refresh bookings
      if (auth.user?.role === "TRAVELER") {
        dispatch(fetchTravelerBookings(auth.user.id));
      } else if (auth.user?.role === "OWNER") {
        dispatch(fetchOwnerBookings(auth.user.id));
      }
    } catch (error) {
      toast.error(`Failed to update booking: ${error}`);
      console.error("Update booking error:", error);
    }
  };

  // Test Favorites Slice
  const handleFetchFavorites = async () => {
    if (!auth.user?.id) {
      toast.error("Please login first");
      return;
    }
    try {
      const result = await dispatch(fetchFavorites(auth.user.id)).unwrap();
      toast.success(`Found ${Array.isArray(result) ? result.length : 0} favorites`);
      console.log("Favorites:", result);
    } catch (error) {
      toast.error(`Failed to fetch favorites: ${error}`);
      console.error("Fetch favorites error:", error);
    }
  };

  const handleToggleFavorite = async (propertyId) => {
    if (!auth.user?.id) {
      toast.error("Please login first");
      return;
    }
    if (!propertyId) {
      toast.error("Please enter a property ID");
      return;
    }
    const isFavorite = favorites.favorites.some(fav => 
      String(fav.property_id) === String(propertyId)
    );
    try {
      await dispatch(toggleFavorite({
        propertyId,
        userId: auth.user.id,
        isFavorite
      })).unwrap();
      toast.success(isFavorite ? "Removed from favorites" : "Added to favorites");
    } catch (error) {
      toast.error(`Failed to toggle favorite: ${error}`);
      console.error("Toggle favorite error:", error);
    }
  };

  // Debug: Check if we can access Redux state
  console.log("TestRedux render - Auth state:", auth);
  console.log("TestRedux render - Property state:", property);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-green-100 border-2 border-green-500 text-green-800 px-4 py-3 rounded mb-4">
          <strong>✅ TestRedux Page is Loading!</strong> If you see this, the component is rendering correctly.
        </div>
        <h1 className="text-3xl font-bold mb-8">Redux Slices Test Page</h1>
          <p className="text-sm text-gray-500 mb-4">If you see this, the component is rendering!</p>
        
        {/* Auth Status */}
        <div className="card p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Auth Status</h2>
          <div className="space-y-2 text-sm">
            <p><strong>Authenticated:</strong> {auth.isAuthenticated ? "Yes" : "No"}</p>
            <p><strong>User ID:</strong> {auth.user?.id || "Not logged in"}</p>
            <p><strong>Role:</strong> {auth.role || "N/A"}</p>
            <p><strong>Email:</strong> {auth.user?.email || "N/A"}</p>
          </div>
        </div>

        {/* Property Slice Tests */}
        <div className="card p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Property Slice Tests</h2>
          
          <div className="space-y-4">
            {/* Search Properties */}
            <div className="border p-4 rounded">
              <h3 className="font-medium mb-2">Search Properties</h3>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Location"
                  value={searchParams.location}
                  onChange={(e) => setSearchParams({ ...searchParams, location: e.target.value })}
                  className="flex-1 px-3 py-2 border rounded"
                />
                <input
                  type="text"
                  placeholder="Type"
                  value={searchParams.type}
                  onChange={(e) => setSearchParams({ ...searchParams, type: e.target.value })}
                  className="flex-1 px-3 py-2 border rounded"
                />
                <button
                  onClick={handleSearchProperties}
                  disabled={property.searchLoading}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
                >
                  {property.searchLoading ? "Loading..." : "Search"}
                </button>
              </div>
              <p className="text-sm text-gray-600">
                Results: {property.searchResults.length} | 
                Error: {typeof property.searchError === 'string' ? property.searchError : property.searchError ? JSON.stringify(property.searchError) : "None"}
              </p>
            </div>

            {/* Get Property */}
            <div className="border p-4 rounded">
              <h3 className="font-medium mb-2">Get Property by ID</h3>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Property ID"
                  value={propertyId}
                  onChange={(e) => setPropertyId(e.target.value)}
                  className="flex-1 px-3 py-2 border rounded"
                />
                <button
                  onClick={handleGetProperty}
                  disabled={property.propertyLoading}
                  className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
                >
                  {property.propertyLoading ? "Loading..." : "Get Property"}
                </button>
              </div>
              <p className="text-sm text-gray-600">
                Current Property: {property.currentProperty?.name || "None"} | 
                Error: {typeof property.propertyError === 'string' ? property.propertyError : property.propertyError ? JSON.stringify(property.propertyError) : "None"}
              </p>
            </div>

            {/* Get Owner Properties */}
            <div className="border p-4 rounded">
              <h3 className="font-medium mb-2">Get Owner Properties</h3>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Owner ID"
                  value={ownerId}
                  onChange={(e) => setOwnerId(e.target.value)}
                  className="flex-1 px-3 py-2 border rounded"
                />
                <button
                  onClick={handleGetOwnerProperties}
                  disabled={property.ownerPropertiesLoading}
                  className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 disabled:opacity-50"
                >
                  {property.ownerPropertiesLoading ? "Loading..." : "Get Properties"}
                </button>
              </div>
              <p className="text-sm text-gray-600">
                Owner Properties: {property.ownerProperties.length} | 
                Error: {typeof property.ownerPropertiesError === 'string' ? property.ownerPropertiesError : property.ownerPropertiesError ? JSON.stringify(property.ownerPropertiesError) : "None"}
              </p>
            </div>
          </div>
        </div>

        {/* Booking Slice Tests */}
        <div className="card p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Booking Slice Tests</h2>
          
          <div className="space-y-4">
            {/* Fetch Bookings */}
            <div className="border p-4 rounded">
              <h3 className="font-medium mb-2">Fetch Bookings</h3>
              <div className="flex gap-2 mb-2">
                <button
                  onClick={handleFetchTravelerBookings}
                  disabled={booking.travelerBookingsLoading}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
                >
                  {booking.travelerBookingsLoading ? "Loading..." : "Fetch Traveler Bookings"}
                </button>
                <button
                  onClick={handleFetchOwnerBookings}
                  disabled={booking.ownerBookingsLoading}
                  className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
                >
                  {booking.ownerBookingsLoading ? "Loading..." : "Fetch Owner Bookings"}
                </button>
              </div>
              <p className="text-sm text-gray-600">
                Traveler: {booking.travelerBookings.length} | 
                Owner: {booking.ownerBookings.length} | 
                Error: {typeof (booking.travelerBookingsError || booking.ownerBookingsError) === 'string' 
                  ? (booking.travelerBookingsError || booking.ownerBookingsError) 
                  : (booking.travelerBookingsError || booking.ownerBookingsError) 
                    ? JSON.stringify(booking.travelerBookingsError || booking.ownerBookingsError) 
                    : "None"}
              </p>
            </div>

            {/* Create Booking */}
            <div className="border p-4 rounded">
              <h3 className="font-medium mb-2">Create Booking</h3>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Property ID"
                  value={bookingData.property_id}
                  onChange={(e) => setBookingData({ ...bookingData, property_id: e.target.value })}
                  className="px-3 py-2 border rounded"
                />
                <input
                  type="number"
                  placeholder="Guests"
                  value={bookingData.guests}
                  onChange={(e) => setBookingData({ ...bookingData, guests: e.target.value })}
                  className="px-3 py-2 border rounded"
                />
                <input
                  type="date"
                  placeholder="Start Date"
                  value={bookingData.start_date}
                  onChange={(e) => setBookingData({ ...bookingData, start_date: e.target.value })}
                  className="px-3 py-2 border rounded"
                />
                <input
                  type="date"
                  placeholder="End Date"
                  value={bookingData.end_date}
                  onChange={(e) => setBookingData({ ...bookingData, end_date: e.target.value })}
                  className="px-3 py-2 border rounded"
                />
              </div>
              <button
                onClick={handleCreateBooking}
                disabled={booking.createBookingLoading}
                className="w-full px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 disabled:opacity-50"
              >
                {booking.createBookingLoading ? "Creating..." : "Create Booking"}
              </button>
              <p className="text-sm text-gray-600 mt-2">
                Error: {typeof booking.createBookingError === 'string' 
                  ? booking.createBookingError 
                  : booking.createBookingError 
                    ? (Array.isArray(booking.createBookingError) 
                      ? booking.createBookingError.map(e => e.msg || JSON.stringify(e)).join(", ")
                      : JSON.stringify(booking.createBookingError))
                    : "None"}
              </p>
            </div>

            {/* Booking List */}
            {(booking.travelerBookings.length > 0 || booking.ownerBookings.length > 0) && (
              <div className="border p-4 rounded">
                <h3 className="font-medium mb-2">Bookings List</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {booking.travelerBookings.map((b) => (
                    <div key={b.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span className="text-sm">Booking {b.id} - {b.status}</span>
                      {b.status === "PENDING" && (
                        <button
                          onClick={() => handleUpdateBookingStatus(b.id, "CANCELLED")}
                          className="px-2 py-1 bg-red-500 text-white text-xs rounded"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  ))}
                  {booking.ownerBookings.map((b) => (
                    <div key={b.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span className="text-sm">Booking {b.id} - {b.status}</span>
                      {b.status === "PENDING" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleUpdateBookingStatus(b.id, "ACCEPTED")}
                            className="px-2 py-1 bg-green-500 text-white text-xs rounded"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleUpdateBookingStatus(b.id, "CANCELLED")}
                            className="px-2 py-1 bg-red-500 text-white text-xs rounded"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Favorites Slice Tests */}
        <div className="card p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Favorites Slice Tests</h2>
          
          <div className="space-y-4">
            {/* Fetch Favorites */}
            <div className="border p-4 rounded">
              <h3 className="font-medium mb-2">Fetch Favorites</h3>
              <button
                onClick={handleFetchFavorites}
                disabled={favorites.favoritesLoading}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
              >
                {favorites.favoritesLoading ? "Loading..." : "Fetch Favorites"}
              </button>
              <p className="text-sm text-gray-600 mt-2">
                Favorites: {favorites.favorites.length} | 
                Error: {typeof favorites.favoritesError === 'string' ? favorites.favoritesError : favorites.favoritesError ? JSON.stringify(favorites.favoritesError) : "None"}
              </p>
            </div>

            {/* Toggle Favorite */}
            <div className="border p-4 rounded">
              <h3 className="font-medium mb-2">Toggle Favorite</h3>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Property ID"
                  value={propertyId}
                  onChange={(e) => setPropertyId(e.target.value)}
                  className="flex-1 px-3 py-2 border rounded"
                />
                <button
                  onClick={() => handleToggleFavorite(propertyId)}
                  disabled={favorites.toggleFavoriteLoading}
                  className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50"
                >
                  {favorites.toggleFavoriteLoading ? "Loading..." : "Toggle Favorite"}
                </button>
              </div>
              <p className="text-sm text-gray-600">
                Error: {typeof favorites.toggleFavoriteError === 'string' ? favorites.toggleFavoriteError : favorites.toggleFavoriteError ? JSON.stringify(favorites.toggleFavoriteError) : "None"}
              </p>
            </div>

            {/* Favorites List */}
            {favorites.favorites.length > 0 && (
              <div className="border p-4 rounded">
                <h3 className="font-medium mb-2">Favorites List</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {favorites.favorites.map((fav) => (
                    <div key={fav.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span className="text-sm">Property {fav.property_id}</span>
                      <button
                        onClick={() => handleToggleFavorite(fav.property_id)}
                        className="px-2 py-1 bg-red-500 text-white text-xs rounded"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Redux DevTools Info */}
        <div className="card p-6 bg-blue-50">
          <h2 className="text-xl font-semibold mb-4">Testing Tips</h2>
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>Open Redux DevTools (browser extension) to see all actions and state changes</li>
            <li>Check the browser console for detailed logs</li>
            <li>Make sure you're logged in before testing bookings and favorites</li>
            <li>Use the property IDs from search results to test other features</li>
            <li>Watch for toast notifications for success/error messages</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

