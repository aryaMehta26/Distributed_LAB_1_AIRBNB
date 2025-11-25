import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { useAuth } from "../../app/auth";
import { 
  fetchTravelerBookings, 
  updateBookingStatus 
} from "../../store/slices/bookingSlice";

export default function TravelerDashboard(){
  const { user } = useAuth();
  const dispatch = useDispatch();
  const {
    travelerBookings,
    travelerBookingsLoading,
    travelerBookingsError,
    updateBookingLoading
  } = useSelector((state) => state.booking);
  const API_BASE = import.meta?.env?.VITE_API_URL || "http://localhost:8000";
  const resolveImageUrl = (url) => {
    if (!url) return "https://picsum.photos/seed/property/400/300";
    return url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
  };
  
  // Sync traveler bookings from Redux
  useEffect(() => {
    if (!user?.id) return;
    dispatch(fetchTravelerBookings(user.id));
    const interval = setInterval(() => {
      dispatch(fetchTravelerBookings(user.id));
    }, 10000);
    return () => clearInterval(interval);
  }, [dispatch, user?.id]);

  const handleCancelBooking = async (bookingId) => {
    try {
      await dispatch(
        updateBookingStatus({ bookingId, status: "CANCELLED" })
      ).unwrap();
      toast.success('Booking cancelled successfully');
    } catch (error) {
      console.error('Failed to cancel booking:', error);
      const errorMessage = typeof error === "string" ? error : 'Failed to cancel booking';
      toast.error(errorMessage);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING": return "bg-yellow-100 text-yellow-800";
      case "ACCEPTED": return "bg-green-100 text-green-800";
      case "CANCELLED": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (travelerBookingsLoading) return <div className="flex justify-center items-center min-h-screen">Loading bookings...</div>;
  if (travelerBookingsError) {
    console.error("Booking error:", travelerBookingsError);
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error loading bookings</h2>
          <p className="text-gray-600">{travelerBookingsError || "Something went wrong"}</p>
          <button onClick={() => dispatch(fetchTravelerBookings(user?.id))} className="mt-4 btn-primary">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const normalized =
      typeof dateString === "string" && !dateString.endsWith("Z")
        ? `${dateString}Z`
        : dateString;
    const date = new Date(normalized);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const bookings = travelerBookings || [];
  const pendingBookings = bookings.filter(b => b.status === "PENDING");
  const acceptedBookings = bookings.filter(b => b.status === "ACCEPTED");
  const totalSpent = acceptedBookings.reduce((sum, b) => sum + (b.total_price || 0), 0);
  
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">Traveler Dashboard</h1>
          <p className="text-gray-600">Manage your bookings and travel history</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Stats Cards */}
          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                  <p className="text-2xl font-semibold text-gray-900">{bookings.length}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Requests</p>
                  <p className="text-2xl font-semibold text-gray-900">{pendingBookings.length}</p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Spent</p>
                  <p className="text-2xl font-semibold text-gray-900">${totalSpent}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Booking History */}
          <div className="lg:col-span-3">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Your Booking History</h2>
            
            {bookings.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings yet</h3>
                <p className="text-gray-600 mb-6">Start exploring properties and make your first reservation!</p>
                <a href="/properties" className="btn-primary">
                  Explore Properties
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bookings.map((booking) => (
                  <div key={booking.id} className="card overflow-hidden">
                    <div className="aspect-w-16 aspect-h-9">
                      <img
                        className="w-full h-48 object-cover"
                        src={resolveImageUrl(booking.property?.photos?.[0])}
                        alt={booking.property?.name || "Property"}
                      />
                    </div>
                    
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-gray-900 truncate">
                          {booking.property?.name || `Property ${booking.property_id}`}
                        </h3>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </span>
                      </div>
                      
                      <div className="text-sm text-gray-600 mb-2">
                        {booking.property?.location || "Location not available"}
                      </div>
                      
                      <div className="space-y-1 text-sm text-gray-600 mb-4">
                        <div className="flex justify-between">
                          <span>Check-in:</span>
                          <span>{formatDate(booking.start_date)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Check-out:</span>
                          <span>{formatDate(booking.end_date)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Guests:</span>
                          <span>{booking.guests}</span>
                        </div>
                        <div className="flex justify-between font-semibold">
                          <span>Total:</span>
                          <span>${booking.total_price}</span>
                        </div>
                      </div>

                      {booking.property?.owner && (
                        <div className="text-sm text-gray-600 mb-3">
                          <span className="font-medium">Hosted by:</span> {booking.property.owner.name}
                        </div>
                      )}

                      {booking.status === "PENDING" && (
                        <button
                          onClick={() => handleCancelBooking(booking.id)}
                          disabled={updateBookingLoading}
                          className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
                        >
                          Cancel Booking
                        </button>
                      )}
                      
                      {booking.status === "ACCEPTED" && (
                        <div className="text-center text-green-600 font-medium py-2">
                          ✓ Confirmed
                        </div>
                      )}
                      
                      {booking.status === "CANCELLED" && (
                        <div className="text-center text-red-600 font-medium py-2">
                          ✗ Cancelled
                        </div>
                      )}
                    </div>
          </div>
        ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
