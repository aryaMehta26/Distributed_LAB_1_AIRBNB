import { Link } from "react-router-dom";
import ScrollRail from "../components/Carousel/ScrollRail";
import PropertyCard from "../components/Property/PropertyCard";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

export default function Home(){
  const API_BASE = import.meta?.env?.VITE_API_URL || "http://localhost:8000";
  const resolveImageUrl = (url) => {
    if (!url) return "https://picsum.photos/seed/property/400/300";
    return url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
  };

  // Fetch real data from API
  const { data: propertiesData, isLoading } = useQuery({
    queryKey: ['home-properties'],
    queryFn: async () => {
      const response = await api.get('/api/properties/search');
      return response.data;
    }
  });

  // Use real data or fallback to empty arrays
  const popularHomes = propertiesData?.items?.slice(0, 5) || [];
  const availableNextMonth = propertiesData?.items?.slice(0, 5) || [];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-red-500 to-pink-500 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Find your next adventure
          </h1>
          <p className="text-xl md:text-2xl mb-8 opacity-90">
            Discover unique stays and experiences around the world
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              className="px-8 py-3 bg-white text-red-500 font-semibold rounded-full hover:bg-gray-100 transition-colors" 
              to="/properties"
            >
              Explore stays
            </Link>
            <Link 
              className="px-8 py-3 border-2 border-white text-white font-semibold rounded-full hover:bg-white hover:text-red-500 transition-colors" 
              to="/experiences"
            >
              Find experiences
            </Link>
          </div>
        </div>
      </section>

      {/* Section Rails */}
      <div className="py-8">
        <ScrollRail title="Popular homes">
          {popularHomes.map(property => (
            <div key={property.id} className="flex-shrink-0 w-80" style={{ scrollSnapAlign: "start" }}>
              <PropertyCard
                property={{
                  ...property,
                  image: resolveImageUrl(property.photos?.[0]) || property.image || "https://picsum.photos/seed/property/800/400",
                  type: property.type || "Entire home"
                }}
              />
            </div>
          ))}
        </ScrollRail>

        <ScrollRail title="Available properties">
          {availableNextMonth.map(property => (
            <div key={property.id} className="flex-shrink-0 w-80" style={{ scrollSnapAlign: "start" }}>
              <PropertyCard
                property={{
                  ...property,
                  image: resolveImageUrl(property.photos?.[0]) || property.image || "https://picsum.photos/seed/property/800/400",
                  type: property.type || "Entire home"
                }}
              />
            </div>
          ))}
        </ScrollRail>
      </div>
    </div>
  );
}
