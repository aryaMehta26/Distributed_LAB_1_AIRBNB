import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { useAuth } from "../../app/auth";

export default function OwnerProperties(){
  const [deletingId, setDeletingId] = useState(null);
  const queryClient = useQueryClient();
  const { user, ready } = useAuth();
  const API_BASE = import.meta?.env?.VITE_API_URL || "http://localhost:8000";
  const resolveImageUrl = (url) => {
    if (!url) return "https://picsum.photos/seed/property/400/300";
    return url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
  };

  // Fetch current owner's properties
  const { data: properties = [], isLoading, error } = useQuery({
    queryKey: ['owner-properties', user?.id],
    enabled: !!user?.id && ready,
    queryFn: async () => {
      const response = await api.get(`/api/properties?owner_id=${user.id}`);
      return response.data || [];
    }
  });

  const deletePropertyMutation = useMutation({
    mutationFn: async (propertyId) => {
      await api.delete(`/api/properties/${propertyId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['owner-properties']);
      toast.success('Property deleted successfully');
    },
    onError: (error) => {
      console.error('Delete property error:', error);
      toast.error('Failed to delete property');
    }
  });

  const handleDelete = async (propertyId) => {
    if (window.confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      setDeletingId(propertyId);
      try {
        await deletePropertyMutation.mutateAsync(propertyId);
      } finally {
        setDeletingId(null);
      }
    }
  };

  if (!ready || isLoading) return <div className="flex justify-center items-center min-h-screen">Loading properties...</div>;
  if (error) return <div className="flex justify-center items-center min-h-screen">Error loading properties: {error.message}</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900 mb-2">My Properties</h1>
            <p className="text-gray-600">Manage your property listings</p>
          </div>
          <Link
            to="/owner/properties/new"
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add Property
          </Link>
        </div>

        {properties.length === 0 ? (
          <div className="card p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No properties yet</h3>
            <p className="text-gray-600 mb-6">Start by adding your first property to begin hosting guests.</p>
            <Link
              to="/owner/properties/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add Your First Property
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <div key={property.id} className="card overflow-hidden">
                <div className="aspect-w-16 aspect-h-9">
                  <img
                    className="w-full h-48 object-cover"
                    src={resolveImageUrl(property.photos?.[0])}
                    alt={property.name}
                  />
                </div>
                
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {property.name}
                    </h3>
                    <span className="text-sm text-gray-500">
                      {property.location}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <svg className="w-4 h-4 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                      </svg>
                      <span className="text-sm text-gray-600">{property.rating || 4.8}</span>
                    </div>
                    <span className="font-semibold text-gray-900">
                      ${property.price}/night
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-4">
                    <div className="flex justify-between">
                      <span>{property.bedrooms} bedrooms</span>
                      <span>{property.bathrooms} bathrooms</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Max {property.max_guests} guests</span>
                      <span>{property.type}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Link
                      to={`/properties/${property.id}`}
                      className="flex-1 btn-secondary text-center flex items-center justify-center gap-1"
                    >
                      <Eye className="w-4 h-4" />
                      View
                    </Link>
                    <Link
                      to={`/owner/properties/${property.id}/edit`}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors text-center flex items-center justify-center gap-1"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(property.id)}
                      disabled={deletingId === property.id}
                      className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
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
