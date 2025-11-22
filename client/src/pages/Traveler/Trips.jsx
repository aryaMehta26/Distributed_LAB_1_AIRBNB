import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Link } from 'react-router-dom';

export default function TravelerTrips() {
  // Fetch booking history
  const { data: trips = [], isLoading, error } = useQuery({
    queryKey: ['traveler-trips'],
    queryFn: async () => {
      const response = await api.get('/api/bookings', {
        params: { role: 'traveler' }
      });
      return response.data;
    }
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING": return "bg-yellow-100 text-yellow-800";
      case "ACCEPTED": return "bg-green-100 text-green-800";
      case "CANCELLED": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (isLoading) return <div className="flex justify-center items-center min-h-screen">Loading trips...</div>;
  if (error) return <div className="flex justify-center items-center min-h-screen">Error loading trips: {error.message}</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">My Trips</h1>
          <p className="text-gray-600">Your booking history and upcoming trips</p>
        </div>

        {trips.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No trips yet</h3>
            <p className="text-gray-600 mb-6">Start exploring and book your first trip!</p>
            <Link to="/properties" className="btn-primary">
              Explore Properties
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {trips.map((trip) => (
              <div key={trip.id} className="card overflow-hidden">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  {/* Property Image */}
                  <div className="lg:col-span-1">
                    <img
                      src={trip.property?.photos?.[0] || "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=300&h=200&fit=crop"}
                      alt={trip.property?.name}
                      className="w-full h-48 lg:h-full object-cover rounded-lg"
                    />
                  </div>

                  {/* Trip Details */}
                  <div className="lg:col-span-3 p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-1">
                          {trip.property?.name}
                        </h3>
                        <p className="text-gray-600 mb-2">{trip.property?.location}</p>
                        <div className="flex items-center text-sm text-gray-500">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
                        </div>
                      </div>
                      <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(trip.status)}`}>
                        {trip.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Guests</label>
                        <p className="text-lg text-gray-900">{trip.guests} guest{trip.guests !== 1 ? 's' : ''}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Total Price</label>
                        <p className="text-lg font-semibold text-gray-900">${trip.total_price}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Booking Date</label>
                        <p className="text-lg text-gray-900">{formatDate(trip.created_at)}</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Link
                        to={`/properties/${trip.property_id}`}
                        className="btn-secondary"
                      >
                        View Property
                      </Link>
                      {trip.status === "PENDING" && (
                        <button className="btn-primary">
                          Contact Host
                        </button>
                      )}
                      {trip.status === "ACCEPTED" && (
                        <button className="btn-primary">
                          Get Directions
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}