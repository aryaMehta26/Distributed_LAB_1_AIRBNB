import { useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { toast } from "sonner";

export default function PropertyDetail(){
  const { id } = useParams();
  
  // Mock data for now
  const data = {
    name: "Sunny Cottage",
    location: "San Jose, CA",
    type: "Entire home",
    amenities: ["WiFi", "Kitchen", "Washer", "Heating"],
    price: 180,
    bedrooms: 2,
    bathrooms: 1,
    image: "https://picsum.photos/seed/a/1200/600",
    defaultStart: "2025-11-02",
    defaultEnd: "2025-11-05"
  };

  const handleBook = () => {
    toast.success("Booking created (Pending)");
  };

  if (!data) return null;
  return (
    <article className="grid gap-4">
      <img src={data.image} alt={data.name} className="w-full max-h-96 object-cover rounded" />
      <h1 className="text-2xl font-semibold">{data.name}</h1>
      <div className="text-gray-600">{data.location} • {data.type}</div>
      <div>Amenities: {data.amenities.join(", ")}</div>
      <div>Bedrooms: {data.bedrooms} • Bathrooms: {data.bathrooms}</div>
      <div className="text-lg">${data.price} / night</div>
      <button onClick={handleBook} className="px-4 py-2 border rounded w-fit">Book</button>
    </article>
  );
}
