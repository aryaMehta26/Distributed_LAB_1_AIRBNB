import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import SearchBar from "./SearchBar";
import { Link } from "react-router-dom";

export default function PropertyList(){
  const [params, setParams] = useState({});
  
  // Mock data for now
  const mockData = {
    items: [
      { id: 1, name: "Sunny Cottage", location: "San Jose, CA", price: 180, image: "https://picsum.photos/seed/a/800/400" },
      { id: 2, name: "Downtown Loft", location: "San Francisco, CA", price: 240, image: "https://picsum.photos/seed/b/800/400" },
      { id: 3, name: "Beach Bungalow", location: "Santa Cruz, CA", price: 210, image: "https://picsum.photos/seed/c/800/400" }
    ]
  };
  
  const data = mockData;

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
