import { Link } from "react-router-dom";
import ScrollRail from "../components/Carousel/ScrollRail";
import PropertyCard from "../components/Property/PropertyCard";
import { useState } from "react";

export default function Home(){
  const [favorites, setFavorites] = useState(new Set());

  // Mock data for different sections
  const popularHomes = [
    { 
      id: 1, 
      name: "Sunny Cottage", 
      location: "Los Angeles, CA", 
      price: 180, 
      image: "https://picsum.photos/seed/la1/400/300",
      type: "Entire home",
      rating: 4.8
    },
    { 
      id: 2, 
      name: "Downtown Loft", 
      location: "Los Angeles, CA", 
      price: 240, 
      image: "https://picsum.photos/seed/la2/400/300",
      type: "Entire apartment",
      rating: 4.9
    },
    { 
      id: 3, 
      name: "Beach Bungalow", 
      location: "Los Angeles, CA", 
      price: 210, 
      image: "https://picsum.photos/seed/la3/400/300",
      type: "Entire home",
      rating: 4.7
    },
    { 
      id: 4, 
      name: "Modern Studio", 
      location: "Los Angeles, CA", 
      price: 150, 
      image: "https://picsum.photos/seed/la4/400/300",
      type: "Entire studio",
      rating: 4.6
    },
    { 
      id: 5, 
      name: "Hillside Villa", 
      location: "Los Angeles, CA", 
      price: 350, 
      image: "https://picsum.photos/seed/la5/400/300",
      type: "Entire villa",
      rating: 4.9
    }
  ];

  const availableNextMonth = [
    { 
      id: 6, 
      name: "Ocean View Condo", 
      location: "San Diego, CA", 
      price: 220, 
      image: "https://picsum.photos/seed/sd1/400/300",
      type: "Entire condo",
      rating: 4.8
    },
    { 
      id: 7, 
      name: "Gaslamp District Loft", 
      location: "San Diego, CA", 
      price: 190, 
      image: "https://picsum.photos/seed/sd2/400/300",
      type: "Entire loft",
      rating: 4.7
    },
    { 
      id: 8, 
      name: "Balboa Park House", 
      location: "San Diego, CA", 
      price: 280, 
      image: "https://picsum.photos/seed/sd3/400/300",
      type: "Entire house",
      rating: 4.9
    },
    { 
      id: 9, 
      name: "Mission Beach Bungalow", 
      location: "San Diego, CA", 
      price: 250, 
      image: "https://picsum.photos/seed/sd4/400/300",
      type: "Entire bungalow",
      rating: 4.8
    },
    { 
      id: 10, 
      name: "La Jolla Penthouse", 
      location: "San Diego, CA", 
      price: 450, 
      image: "https://picsum.photos/seed/sd5/400/300",
      type: "Entire penthouse",
      rating: 5.0
    }
  ];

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
    <div className="min-h-screen bg-white">
      {/* Test Validators Section - Remove this after testing */}
      <div className="bg-yellow-50 border-b border-yellow-200 p-4">
        <TestValidators />
      </div>
      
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
        <ScrollRail title="Popular homes in Los Angeles">
          {popularHomes.map(property => (
            <div key={property.id} className="flex-shrink-0 w-80" style={{ scrollSnapAlign: "start" }}>
              <PropertyCard
                property={property}
                onToggleFavorite={handleToggleFavorite}
              />
            </div>
          ))}
        </ScrollRail>

        <ScrollRail title="Available next month in San Diego">
          {availableNextMonth.map(property => (
            <div key={property.id} className="flex-shrink-0 w-80" style={{ scrollSnapAlign: "start" }}>
              <PropertyCard
                property={property}
                onToggleFavorite={handleToggleFavorite}
              />
            </div>
          ))}
        </ScrollRail>
      </div>
    </div>
  );
}
