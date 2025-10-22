import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
export default function TravelerDashboard(){
  const { data } = useQuery({ queryKey:["travelerBookings"], queryFn: async()=> (await api.get("/api/bookings?role=traveler")).data });
  return (
    <section className="grid gap-3">
      <h1 className="text-xl font-semibold">Traveler Dashboard</h1>
      <pre className="bg-gray-50 p-3 rounded overflow-auto">{JSON.stringify(data, null, 2)}</pre>
    </section>
  );
}
