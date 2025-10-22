import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import SearchBar from "./SearchBar";
import PropertyCard from "../../components/Property/PropertyCard";

export default function PropertyList(){
  const [params, setParams] = useState({});
  const [favorites, setFavorites] = useState(new Set());
  
  // Mock data for now
  const mockData = {
    items: [
      { 
        id: 1, 
        name: "Sunny Cottage", 
        location: "San Jose, CA", 
        price: 180, 
        image: "https://picsum.photos/seed/a/800/400",
        type: "Entire home",
        rating: 4.8,
        nights: 2
      },
      { 
        id: 2, 
        name: "Downtown Loft", 
        location: "San Francisco, CA", 
        price: 240, 
        image: "https://picsum.photos/seed/b/800/400",
        type: "Entire apartment",
        rating: 4.9,
        nights: 3
      },
      { 
        id: 3, 
        name: "Beach Bungalow", 
        location: "Santa Cruz, CA", 
        price: 210, 
        image: "https://picsum.photos/seed/c/800/400",
        type: "Entire home",
        rating: 4.7,
        nights: 2
      },
      { 
        id: 4, 
        name: "Mountain Cabin", 
        location: "Lake Tahoe, CA", 
        price: 320, 
        image: "https://picsum.photos/seed/d/800/400",
        type: "Entire cabin",
        rating: 4.9,
        nights: 4
      },
      { 
        id: 5, 
        name: "City Studio", 
        location: "Oakland, CA", 
        price: 150, 
        image: "https://picsum.photos/seed/e/800/400",
        type: "Entire studio",
        rating: 4.6,
        nights: 1
      },
      { 
        id: 6, 
        name: "Vineyard Villa", 
        location: "Napa Valley, CA", 
        price: 450, 
        image: "https://picsum.photos/seed/f/800/400",
        type: "Entire villa",
        rating: 5.0,
        nights: 3
      }
    ]
  };
  
  const data = mockData;

  const handleToggleFavorite = (propertyId, isFavorite) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (isFavorite) {
        newFavorites.add(propertyId);
      } else {
        newFavorites.delete(propertyId);
      }
      return newFavorites;
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <SearchBar onSearch={setParams} />
      <div className="container mx-auto px-4 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {data?.items?.map(property => (
            <PropertyCard
              key={property.id}
              property={property}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
