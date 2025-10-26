import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";

export default function TravelerDashboard(){
  // Fetch real bookings from API
  const { data: bookings = [], isLoading, error } = useQuery({
    queryKey: ['bookings'],
    queryFn: async () => {
      const response = await api.get('/api/bookings');
      return response.data;
    }
  });
  
  if (isLoading) return <div>Loading bookings...</div>;
  if (error) return <div>Error loading bookings: {error.message}</div>;
  
  return (
    <section className="grid gap-3">
      <h1 className="text-xl font-semibold">Traveler Dashboard</h1>
      <div className="bg-gray-50 p-3 rounded">
        <h2 className="font-medium mb-2">Your Bookings</h2>
        {bookings.length === 0 ? (
          <p>No bookings found. Make a reservation to see them here!</p>
        ) : (
          bookings.map(booking => (
            <div key={booking.id} className="border-b pb-2 mb-2">
              <p>Booking #{booking.id} - Status: {booking.status}</p>
              <p>Property: {booking.property?.name || `Property ID: ${booking.property_id}`}</p>
              <p>Dates: {booking.start_date} to {booking.end_date}</p>
              <p>Guests: {booking.guests} - Total: ${booking.total_price}</p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
