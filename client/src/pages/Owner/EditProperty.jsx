import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import PropertyForm from "../../components/Forms/PropertyForm";
import { toast } from "sonner";

export default function EditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({ 
    queryKey: ["property", id], 
    queryFn: async () => (await api.get(`/api/properties/${id}`)).data 
  });

  const updatePropertyMutation = useMutation({
    mutationFn: async (values) => {
      const ownerId = data?.owner_id || 3; // Use the property's owner_id or default to 3
      return (await api.put(`/api/properties/${id}?owner_id=${ownerId}`, values)).data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["property", id] });
      toast.success("Property updated successfully!");
      navigate("/owner/properties");
    },
    onError: (error) => {
      console.error("Property update failed:", error);
      toast.error("Failed to update property. Please try again.");
    }
  });

  const handleSubmit = async (values) => {
    console.log("EditProperty: handleSubmit called with values:", values);
    console.log("EditProperty: updatePropertyMutation:", updatePropertyMutation);
    try {
      const result = await updatePropertyMutation.mutateAsync(values);
      console.log("EditProperty: mutation completed successfully", result);
      toast.success("Property updated successfully!");
      navigate("/owner/properties");
    } catch (error) {
      console.error("EditProperty: mutation failed:", error);
      toast.error("Failed to update property. Please try again.");
    }
  };

  const handleCancel = () => {
    navigate("/owner/properties");
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-8"></div>
          <div className="space-y-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="card p-6">
                <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((j) => (
                    <div key={j} className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-10 bg-gray-200 rounded"></div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-900 mb-4">Property Not Found</h1>
          <p className="text-gray-600">The property you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <PropertyForm 
      initial={data}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      isEditing={true}
    />
  );
}
