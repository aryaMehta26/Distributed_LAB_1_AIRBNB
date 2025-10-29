import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Star, Users } from "lucide-react";
import { useAuth } from "../../app/auth";

export default function TravelerHistory() {
  const { user } = useAuth();
  // Fetch bookings for the logged-in traveler
  const { data: bookings = [], isLoading, error } = useQuery({
    queryKey: ['traveler-history', user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const response = await api.get('/api/bookings', { params: { role: 'traveler', traveler_id: user.id } });
      return response.data;
    }
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING": return "bg-yellow-100 text-yellow-800";
      case "ACCEPTED": return "bg-green-100 text-green-800";
      case "CANCELLED": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "PENDING": return "⏳";
      case "ACCEPTED": return "✅";
      case "CANCELLED": return "❌";
      default: return "📋";
    }
  };

  if (isLoading) return <div className="flex justify-center items-center min-h-screen">Loading history...</div>;
  if (error) return <div className="flex justify-center items-center min-h-screen">Error loading history: {error.message}</div>;

  // Filter for completed stays (ACCEPTED status)
  const completedStays = bookings.filter(booking => booking.status === "ACCEPTED");
  const allBookings = bookings;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">Travel History</h1>
          <p className="text-gray-600">Your complete booking history and travel experiences</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Trips</p>
                <p className="text-2xl font-semibold text-gray-900">{allBookings.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed Stays</p>
                <p className="text-2xl font-semibold text-gray-900">{completedStays.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Star className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Spent</p>
                <p className="text-2xl font-semibold text-gray-900">
                  ${completedStays.reduce((sum, booking) => sum + (booking.total_price || 0), 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900">Booking Timeline</h2>
          
          {allBookings.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <Calendar className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings yet</h3>
              <p className="text-gray-600 mb-6">Start exploring properties and make your first reservation!</p>
              <Link to="/properties" className="btn-primary">
                Explore Properties
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {allBookings.map((booking, index) => (
                <div key={booking.id} className="card p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-2xl">{getStatusIcon(booking.status)}</span>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {booking.property?.name || `Property ${booking.property_id}`}
                          </h3>
                          <div className="flex items-center text-sm text-gray-600">
                            <MapPin className="w-4 h-4 mr-1" />
                            {booking.property?.location || "Location not available"}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="w-4 h-4 mr-2" />
                          <div>
                            <div className="font-medium">Check-in</div>
                            <div>{formatDate(booking.start_date)}</div>
                          </div>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="w-4 h-4 mr-2" />
                          <div>
                            <div className="font-medium">Check-out</div>
                            <div>{formatDate(booking.end_date)}</div>
                          </div>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Users className="w-4 h-4 mr-2" />
                          <div>
                            <div className="font-medium">Guests</div>
                            <div>{booking.guests} {booking.guests === 1 ? 'guest' : 'guests'}</div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-lg font-semibold text-gray-900">
                          ${booking.total_price}
                        </div>
                        <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </span>
                      </div>

                      {booking.property?.owner && (
                        <div className="mt-3 text-sm text-gray-600">
                          <span className="font-medium">Hosted by:</span> {booking.property.owner.name}
                        </div>
                      )}
                    </div>

                    <div className="ml-6">
                      <Link
                        to={`/properties/${booking.property_id}`}
                        className="btn-secondary"
                      >
                        View Property
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

