import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
export default function TravelerDashboard(){
  // Mock data for now
  const data = {
    items: [
      { id: 101, status: "PENDING", propertyId: 1, owner: "Olivia" }
    ]
  };
  
  return (
    <section className="grid gap-3">
      <h1 className="text-xl font-semibold">Traveler Dashboard</h1>
      <div className="bg-gray-50 p-3 rounded">
        <h2 className="font-medium mb-2">Your Bookings</h2>
        {data.items.map(booking => (
          <div key={booking.id} className="border-b pb-2 mb-2">
            <p>Booking #{booking.id} - Status: {booking.status}</p>
            <p>Property ID: {booking.propertyId} - Owner: {booking.owner}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
