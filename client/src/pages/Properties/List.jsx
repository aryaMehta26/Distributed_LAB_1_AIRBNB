import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import SearchBar from "./SearchBar";
import PropertyCard from "../../components/Property/PropertyCard";

export default function PropertyList(){
  const [params, setParams] = useState({});
  
  const API_BASE = import.meta?.env?.VITE_API_URL || "http://localhost:8000";
  const resolveImageUrl = (url) => {
    if (!url) return "https://picsum.photos/seed/property/400/300";
    return url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
  };
  
  // Fetch real data from API
  const { data, isLoading, error } = useQuery({
    queryKey: ['properties', params],
    queryFn: async () => {
      // Filter out undefined values from params
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([_, value]) => value !== undefined && value !== '')
      );
      const response = await api.get('/api/properties/search', { params: cleanParams });
      return response.data;
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SearchBar onSearch={setParams} />
        <div className="container mx-auto px-4 pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card overflow-hidden animate-pulse">
                <div className="h-48 bg-gray-200"></div>
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SearchBar onSearch={setParams} />
        <div className="container mx-auto px-4 pb-8">
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Error loading properties</h2>
            <p className="text-gray-600">{error.message}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SearchBar onSearch={setParams} />
      <div className="container mx-auto px-4 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {data?.items?.map(property => (
            <PropertyCard
              key={property.id}
              property={{
                ...property,
                image: resolveImageUrl(property.photos?.[0]) || property.image || "https://picsum.photos/seed/property/800/400",
                type: property.type || "Entire home"
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
