import { useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { toast } from "sonner";

export default function PropertyDetail(){
  const { id } = useParams();
  const { data } = useQuery({
    queryKey: ["property", id],
    queryFn: async () => (await api.get(`/api/properties/${id}`)).data,
  });

  const m = useMutation({
    mutationFn: async () => (await api.post("/api/bookings", { propertyId: Number(id), startDate: data.defaultStart, endDate: data.defaultEnd, guests: 2})).data,
    onSuccess: () => toast.success("Booking created (Pending)"),
  });

  if (!data) return null;
  return (
    <article className="grid gap-4">
      <img src={data.image} alt={data.name} className="w-full max-h-96 object-cover rounded" />
      <h1 className="text-2xl font-semibold">{data.name}</h1>
      <div className="text-gray-600">{data.location} • {data.type}</div>
      <div>Amenities: {data.amenities.join(", ")}</div>
      <div>Bedrooms: {data.bedrooms} • Bathrooms: {data.bathrooms}</div>
      <div className="text-lg">${data.price} / night</div>
      <button onClick={()=>m.mutate()} className="px-4 py-2 border rounded w-fit">Book</button>
    </article>
  );
}
