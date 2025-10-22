import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
export default function OwnerDashboard(){
  // Mock data for now
  const data = {
    items: [
      { id: 201, status: "PENDING", propertyId: 1, traveler: "Ava" }
    ]
  };
  
  return (
    <section className="grid gap-3">
      <h1 className="text-xl font-semibold">Owner Dashboard</h1>
      <div className="bg-gray-50 p-3 rounded">
        <h2 className="font-medium mb-2">Booking Requests</h2>
        {data.items.map(booking => (
          <div key={booking.id} className="border-b pb-2 mb-2">
            <p>Booking #{booking.id} - Status: {booking.status}</p>
            <p>Property ID: {booking.propertyId} - Traveler: {booking.traveler}</p>
            <div className="flex gap-2 mt-2">
              <button className="px-3 py-1 bg-green-500 text-white rounded text-sm">Accept</button>
              <button className="px-3 py-1 bg-red-500 text-white rounded text-sm">Decline</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
