import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/auth';

export default function OwnerFavorites() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const API_BASE = import.meta?.env?.VITE_API_URL || "http://localhost:8000";
  const resolveImageUrl = (url) => {
    if (!url) return "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop";
    return url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
  };

  // Fetch favorites for the current owner
  const { data: favorites = [], isLoading, error } = useQuery({
    queryKey: ['owner-favorites', user?.id],
    queryFn: async () => {
      // Use the current user's ID to get their favorites
      const ownerId = user?.id || 3; // Default to Alice (ID 3) for development
      const response = await api.get(`/api/favorites/?user_id=${ownerId}`);
      return response.data;
    },
    enabled: !!user // Only run query when user is loaded
  });

  // Remove from favorites mutation
  const removeFavoriteMutation = useMutation({
    mutationFn: async (propertyId) => {
      const ownerId = user?.id || 3; // Default to Alice (ID 3) for development
      await api.delete(`/api/favorites/${propertyId}?user_id=${ownerId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['owner-favorites']);
      toast.success('Removed from favorites');
    },
    onError: (error) => {
      toast.error('Failed to remove from favorites');
      console.error('Remove favorite error:', error);
    }
  });

  const handleRemoveFavorite = (propertyId) => {
    removeFavoriteMutation.mutate(propertyId);
  };

  if (isLoading) return <div className="flex justify-center items-center min-h-screen">Loading favorites...</div>;
  if (error) return <div className="flex justify-center items-center min-h-screen">Error loading favorites: {error.message}</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">My Favorites</h1>
          <p className="text-gray-600">Properties you've saved for inspiration and reference</p>
        </div>

        {favorites.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No favorites yet</h3>
            <p className="text-gray-600 mb-6">Start exploring properties and save your favorites for inspiration!</p>
            <Link to="/properties" className="btn-primary">
              Explore Properties
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((favorite) => (
              <div key={favorite.id} className="card overflow-hidden">
                <div className="relative">
                  <img
                    src={resolveImageUrl(favorite.property?.photos?.[0])}
                    alt={favorite.property?.name}
                    className="w-full h-48 object-cover"
                  />
                  <button
                    onClick={() => handleRemoveFavorite(favorite.property_id)}
                    className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-lg hover:bg-gray-50 transition-colors"
                    disabled={removeFavoriteMutation.isPending}
                  >
                    <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                    </svg>
                  </button>
                </div>
                
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {favorite.property?.name}
                    </h3>
                    <span className="text-sm text-gray-500">
                      {favorite.property?.location}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <svg className="w-4 h-4 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                      </svg>
                      <span className="text-sm text-gray-600">{favorite.property?.rating || 4.8}</span>
                    </div>
                    <span className="font-semibold text-gray-900">
                      ${favorite.property?.price}/night
                    </span>
                  </div>
                  
                  <div className="mt-4 flex gap-2">
                    <Link
                      to={`/properties/${favorite.property_id}`}
                      className="flex-1 btn-secondary text-center"
                    >
                      View Details
                    </Link>
                    <button
                      onClick={() => handleRemoveFavorite(favorite.property_id)}
                      className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      disabled={removeFavoriteMutation.isPending}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
