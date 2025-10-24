import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import ProfileDashboard from "../../components/Profile/ProfileDashboard";
import { toast } from "sonner";
import { Plus, Home, Calendar, Users, Settings } from "lucide-react";

export default function OwnerProfile(){
  const queryClient = useQueryClient();
  
  const { data, isLoading } = useQuery({ 
    queryKey: ["ownerProfile"], 
    queryFn: async () => (await api.get("/api/owner/profile")).data 
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (values) => (await api.put("/api/owner/profile", values)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ownerProfile"] });
      toast.success("Profile updated successfully!");
    },
    onError: () => {
      toast.error("Failed to update profile. Please try again.");
    }
  });

  const handleProfileSubmit = async (values) => {
    await updateProfileMutation.mutateAsync(values);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-8"></div>
          <div className="space-y-6">
            <div className="flex items-center space-x-6">
              <div className="w-24 h-24 bg-gray-200 rounded-full"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-32"></div>
                <div className="h-3 bg-gray-200 rounded w-48"></div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-20"></div>
                  <div className="h-10 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-900 mb-4">Profile Not Found</h1>
          <p className="text-gray-600">Unable to load your profile. Please try refreshing the page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Host Dashboard</h1>
        <p className="text-gray-600 mt-1">Manage your hosting business</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
            
            <div className="space-y-4">
              <Link
                to="/owner/properties/new"
                className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <Plus className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Add Property</h3>
                  <p className="text-sm text-gray-600">List a new property</p>
                </div>
              </Link>

              <Link
                to="/owner/properties"
                className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Home className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">My Properties</h3>
                  <p className="text-sm text-gray-600">Manage listings</p>
                </div>
              </Link>

              <Link
                to="/owner/dashboard"
                className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Bookings</h3>
                  <p className="text-sm text-gray-600">View reservations</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Host Stats */}
          <div className="card p-6 mt-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Host Stats</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Properties</span>
                <span className="font-semibold text-gray-900">0</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Total Bookings</span>
                <span className="font-semibold text-gray-900">0</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">This Month</span>
                <span className="font-semibold text-gray-900">$0</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Rating</span>
                <span className="font-semibold text-gray-900">New Host</span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Section */}
        <div className="lg:col-span-2">
          <ProfileDashboard 
            profile={data} 
            onUpdate={handleProfileSubmit}
          />
        </div>
      </div>
    </div>
  );
}
