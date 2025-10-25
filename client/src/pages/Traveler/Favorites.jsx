import { useState } from "react";
import PropertyCard from "../../components/Property/PropertyCard";

export default function TravelerFavorites(){
  const [favorites, setFavorites] = useState(new Set([1, 3, 5])); // Mock favorite IDs
  
  // Mock data for favorited properties
  const mockProperties = [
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
  ];

  // Filter to only show favorited properties
  const favoritedProperties = mockProperties.filter(property => favorites.has(property.id));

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
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">Your favorites</h1>
          <p className="text-gray-600">
            {favoritedProperties.length} {favoritedProperties.length === 1 ? 'property' : 'properties'} saved
          </p>
        </div>

        {favoritedProperties.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No favorites yet</h2>
            <p className="text-gray-600 mb-6">Start exploring and save properties you love</p>
            <a 
              href="/properties" 
              className="inline-block px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors"
            >
              Explore properties
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {favoritedProperties.map(property => (
              <div 
                key={property.id} 
                className="animate-in fade-in duration-300"
                style={{ animationDelay: `${favoritedProperties.indexOf(property) * 100}ms` }}
              >
                <PropertyCard
                  property={property}
                  onToggleFavorite={handleToggleFavorite}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
