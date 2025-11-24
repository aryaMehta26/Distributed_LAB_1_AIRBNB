import { useParams, Navigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import BookingForm from "../../components/Forms/BookingForm";
import { toast } from "sonner";
import { useAuth } from "../../app/auth";

export default function PropertyDetail(){
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { user, ready } = useAuth();
  const isAuthenticated = ready && !!user;
  
  const API_BASE = import.meta?.env?.VITE_API_URL || "http://localhost:8000";
  const resolveImageUrl = (url) => {
    if (!url) return "https://picsum.photos/seed/property/400/300";
    return url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
  };
  
  const { data, isLoading, error } = useQuery({ 
    queryKey: ["property", id], 
    queryFn: async () => (await api.get(`/api/properties/${id}`)).data,
    enabled: isAuthenticated
  });

  // Check if property is in favorites
  const canManageFavorites = user?.role === "TRAVELER";
  const { data: favorites = [] } = useQuery({
    queryKey: ['favorites', user?.id],
    queryFn: async () => {
      const response = await api.get(`/api/favorites`);
      return response.data;
    },
    enabled: isAuthenticated && canManageFavorites
  });

  const isFavorite = favorites.some(fav => fav.property_id === id);

  // Add/Remove from favorites mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async () => {
      if (!canManageFavorites) return;
      if (isFavorite) {
        await api.delete(`/api/favorites/${id}`);
      } else {
        await api.post(`/api/favorites/${id}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['favorites']);
      toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
    },
    onError: (error) => {
      toast.error('Failed to update favorites');
      console.error('Favorite error:', error);
    }
  });

  const handleToggleFavorite = () => {
    if (!canManageFavorites) return;
    toggleFavoriteMutation.mutate();
  };

  if (!ready) {
    return <div className="min-h-screen bg-white flex items-center justify-center">Loading...</div>;
  }

  const isOwnerViewingOwnProperty =
    user?.role === "OWNER" &&
    (data.owner_id === user.id || data.owner?.id === user.id);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="animate-pulse">
          <div className="h-96 bg-gray-200"></div>
          <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-8 bg-gray-200 rounded w-2/3"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-32 bg-gray-200 rounded"></div>
                <div className="h-24 bg-gray-200 rounded"></div>
              </div>
              <div className="lg:col-span-1">
                <div className="h-96 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-900 mb-4">Property Not Found</h1>
          <p className="text-gray-600">The property you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-white">
      {/* Image Gallery */}
      <div className="grid grid-cols-4 grid-rows-2 gap-2 h-80 md:h-96">
        {/* Big left image (2x2) */}
        <div className="col-span-4 md:col-span-2 md:row-span-2">
          <img 
            src={resolveImageUrl(data.photos?.[0]) || "https://picsum.photos/seed/a/1200/600"} 
            alt={data.name} 
            className="w-full h-full object-cover rounded-l-lg md:rounded-l-xl"
          />
        </div>
        {/* Four smaller images on the right in 2x2 grid */}
        {(() => {
          const thumbs = (data.photos || []).slice(1, 5);
          // Only show actual photos, don't fill with stock photos
          const totalImages = Math.min(thumbs.length, 4);
          return thumbs.slice(0, 4).map((image, index) => {
            const rounded = index === 0
              ? "md:rounded-tr-xl"
              : index === 1
                ? ""
                : index === 2
                  ? ""
                  : "md:rounded-br-xl";
            return (
              <div key={index} className="col-span-2 md:col-span-1 row-span-1">
                <img
                  src={resolveImageUrl(image)}
                  alt={`${data.name} ${index + 2}`}
                  className={`w-full h-full object-cover rounded-none ${rounded}`}
                />
              </div>
            );
          });
        })()}
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Header */}
            <div className="mb-6">
              <div className="flex justify-between items-start mb-2">
                <h1 className="text-3xl font-semibold text-gray-900">{data.name}</h1>
                {canManageFavorites && (
                  <button
                    onClick={handleToggleFavorite}
                    disabled={toggleFavoriteMutation.isPending}
                    className={`p-2 rounded-full transition-colors ${
                      isFavorite 
                        ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <svg className="w-6 h-6" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                )}
              </div>
              <div className="flex items-center gap-4 text-gray-600 mb-4">
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4 text-gray-900" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span className="font-medium">4.8</span>
                  <span>(127 reviews)</span>
                </div>
                <span>•</span>
                <span>{data.location}</span>
                <span>•</span>
                <span>{data.bedrooms} bedroom{data.bedrooms !== 1 ? 's' : ''}</span>
                <span>•</span>
                <span>{data.bathrooms} bathroom{data.bathrooms !== 1 ? 's' : ''}</span>
              </div>
            </div>

            {/* Host Info */}
                  <div className="border-t border-b py-6 mb-6">
                    <div className="flex items-center gap-4">
                      {data.owner?.avatar_url ? (
                        <img 
                          src={resolveImageUrl(data.owner.avatar_url)} 
                          alt="Host"
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-500 font-semibold text-lg">
                            {data.owner?.name?.charAt(0)?.toUpperCase() || "?"}
                          </span>
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold">Hosted by {data.owner?.name || "Unknown Host"}</h3>
                        <p className="text-sm text-gray-600">Joined in {data.owner?.created_at ? new Date(data.owner.created_at).getFullYear() : "2020"}</p>
                      </div>
                    </div>
                  </div>

            {/* Description */}
            <div className="mb-6">
              <p className="text-gray-700 leading-relaxed">{data.description}</p>
            </div>

            {/* Amenities */}
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-4">What this place offers</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(data.amenities || ["WiFi", "Kitchen", "Washer", "Heating", "Parking", "Garden"]).map((amenity, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-gray-100 rounded flex items-center justify-center">
                      <svg className="w-4 h-4 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-gray-700">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Booking / Owner Panel */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              {!isOwnerViewingOwnProperty ? (
                <BookingForm 
                  propertyId={id}
                  price={data.price}
                  availability={data.availability || []}
                  onBookingSuccess={(booking) => {
                    console.log("Booking created:", booking);
                  }}
                />
              ) : (
                <div className="card p-6 text-center space-y-3">
                  <h3 className="text-xl font-semibold text-gray-900">This is your property</h3>
                  <p className="text-gray-600">
                    Travelers will see the booking form here. You can manage requests from the Owner dashboard.
                  </p>
                  <button
                    onClick={() => window.location.assign("/owner/dashboard")}
                    className="btn-primary w-full"
                  >
                    Go to Owner Dashboard
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
