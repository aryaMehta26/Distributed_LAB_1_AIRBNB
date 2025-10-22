import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import SearchBar from "./SearchBar";
import { Link } from "react-router-dom";

export default function PropertyList(){
  const [params, setParams] = useState({});
  const { data } = useQuery({
    queryKey: ["properties", params],
    queryFn: async () => {
      const usp = new URLSearchParams(params);
      const { data } = await api.get(`/api/properties/search?${usp.toString()}`);
      return data;
    }
  });

  return (
    <section className="grid gap-4">
      <SearchBar onSearch={setParams} />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data?.items?.map(p => (
          <Link key={p.id} to={`/properties/${p.id}`} className="border rounded overflow-hidden">
            <img src={p.image} alt={p.name} className="w-full h-40 object-cover" />
            <div className="p-3">
              <div className="font-medium">{p.name}</div>
              <div className="text-sm text-gray-600">{p.location}</div>
              <div className="mt-1">${p.price}/night</div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
