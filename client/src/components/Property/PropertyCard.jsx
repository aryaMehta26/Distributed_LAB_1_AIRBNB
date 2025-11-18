import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { toast } from 'sonner';
import { useAuth } from '../../app/auth';

export default function PropertyCard({ property }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  const API_BASE = import.meta?.env?.VITE_API_URL || "http://localhost:8000";
  const resolveImageUrl = (url) => {
    if (!url) return "https://picsum.photos/seed/property/400/300";
    return url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
  };

  // Fetch favorites for the current user
  const { data: favorites = [] } = useQuery({
    queryKey: ['favorites', user?.id],
    queryFn: async () => {
      const userId = user?.id || 1; // Default to user ID 1 for development
      const response = await api.get(`/api/favorites/?user_id=${userId}`);
      return response.data;
    },
    enabled: !!user, // Only run when user is loaded
  });

  const isFavorite = favorites.some(fav => fav.property_id === property.id);

  // Add/Remove from favorites mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async () => {
      const userId = user?.id || 1; // Default to user ID 1 for development
      if (isFavorite) {
        await api.delete(`/api/favorites/${property.id}?user_id=${userId}`);
      } else {
        await api.post(`/api/favorites/${property.id}?user_id=${userId}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['favorites', user?.id]);
      toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
    },
    onError: (error) => {
      toast.error('Failed to update favorites');
      console.error('Favorite error:', error);
    }
  });

  const handleFavoriteToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error("Please log in to manage favorites.");
      return;
    }
    toggleFavoriteMutation.mutate();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleFavoriteToggle(e);
    }
  };

  return (
    <Link
      to={`/properties/${property.id}`}
      className="block group cursor-pointer"
    >
      <div className="card overflow-hidden">
        {/* Image Container */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={resolveImageUrl(property.image)}
            alt={property.name}
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
            onLoad={() => setImageLoaded(true)}
            loading="lazy"
          />
          
          {/* Loading placeholder */}
          {!imageLoaded && (
            <div className="absolute inset-0 bg-gray-200 animate-pulse" />
          )}

          {/* Guest Favorite Badge */}
          <div className="absolute left-3 top-3">
            <span className="badge text-gray-700">
              Guest favorite
            </span>
          </div>

          {/* Heart Icon */}
          <button
            onClick={handleFavoriteToggle}
            onKeyDown={handleKeyDown}
            className="absolute right-3 top-3 p-2 bg-white rounded-full shadow-lg hover:bg-gray-50 transition-colors"
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            aria-pressed={isFavorite}
            disabled={toggleFavoriteMutation.isPending}
          >
            {toggleFavoriteMutation.isPending ? (
              <div className="w-5 h-5 border-2 border-gray-300 border-t-red-500 rounded-full animate-spin"></div>
            ) : (
              <svg
                className={`w-5 h-5 transition-colors ${
                  isFavorite ? "text-red-500 fill-current" : "text-gray-700"
                }`}
                fill={isFavorite ? "currentColor" : "none"}
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 truncate">
                {property.name}
              </h3>
              <p className="text-sm text-gray-600 truncate">
                {property.location}
              </p>
            </div>
            <div className="flex items-center gap-1 ml-2">
              <svg className="w-4 h-4 text-gray-900" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="text-sm font-medium text-gray-900">
                {property.rating || "4.8"}
              </span>
            </div>
          </div>
          
          <div className="text-sm text-gray-600 mb-1">
            {property.type || "Entire home"}
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-sm">
              <span className="font-semibold text-gray-900">
                ${property.price}
              </span>
              <span className="text-gray-600"> night</span>
            </div>
            {property.nights && (
              <div className="text-sm text-gray-600">
                for {property.nights} nights
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
