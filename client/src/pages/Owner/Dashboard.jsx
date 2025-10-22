import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
export default function OwnerDashboard(){
  const { data } = useQuery({ queryKey:["ownerBookings"], queryFn: async()=> (await api.get("/api/bookings?role=owner")).data });
  return (
    <section className="grid gap-3">
      <h1 className="text-xl font-semibold">Owner Dashboard</h1>
      <pre className="bg-gray-50 p-3 rounded overflow-auto">{JSON.stringify(data, null, 2)}</pre>
    </section>
  );
}
