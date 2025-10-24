import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import ProfileDashboard from "../../components/Profile/ProfileDashboard";
import { toast } from "sonner";

export default function TravelerProfile(){
  const queryClient = useQueryClient();
  
  const { data, isLoading } = useQuery({ 
    queryKey: ["travelerProfile"], 
    queryFn: async () => (await api.get("/api/traveler/profile")).data 
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (values) => (await api.put("/api/traveler/profile", values)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["travelerProfile"] });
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
      <div className="max-w-2xl mx-auto p-6">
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
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-900 mb-4">Profile Not Found</h1>
          <p className="text-gray-600">Unable to load your profile. Please try refreshing the page.</p>
        </div>
      </div>
    );
  }

  return (
    <ProfileDashboard 
      profile={data} 
      onUpdate={handleProfileSubmit}
    />
  );
}
