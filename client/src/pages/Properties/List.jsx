import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { searchProperties } from "../../store/slices/propertySlice";
import SearchBar from "./SearchBar";
import PropertyCard from "../../components/Property/PropertyCard";
import { useAuth } from "../../app/auth";

export default function PropertyList() {
  const [params, setParams] = useState({});
  const dispatch = useDispatch();
  const { user, ready } = useAuth();
  const {
    searchResults,
    searchLoading,
    searchError
  } = useSelector((state) => state.property);

  const API_BASE = import.meta?.env?.VITE_API_URL || "http://localhost:8000";
  const resolveImageUrl = (url) => {
    if (!url) return "https://picsum.photos/seed/property/400/300";
    return url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
  };

  // Fetch properties when params change
  useEffect(() => {
    if (!ready || !user) return;
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([_, value]) => value !== undefined && value !== '')
    );
    dispatch(searchProperties(cleanParams));
  }, [dispatch, params, ready, user]);

  if (!ready) {
    return <div className="min-h-screen bg-white flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (searchLoading && searchResults.length === 0) {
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

  if (searchError) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SearchBar onSearch={setParams} />
        <div className="container mx-auto px-4 pb-8">
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Error loading properties</h2>
            <p className="text-gray-600">{searchError || "Something went wrong"}</p>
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
          {searchResults?.map(property => (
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
