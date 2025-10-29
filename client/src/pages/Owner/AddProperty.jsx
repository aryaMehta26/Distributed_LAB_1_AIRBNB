import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import PropertyForm from "../../components/Forms/PropertyForm";
import { toast } from "sonner";
import { useAuth } from "../../app/auth";

export default function AddProperty() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const createPropertyMutation = useMutation({
    mutationFn: async (values) => (await api.post(`/api/properties?owner_id=${user?.id ?? ""}`, values)).data,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      toast.success("Property created successfully!");
      navigate("/owner/properties");
    },
    onError: (error) => {
      console.error("Property creation failed:", error);
      toast.error("Failed to create property. Please try again.");
    }
  });

  const handleSubmit = async (values) => {
    await createPropertyMutation.mutateAsync(values);
  };

  const handleCancel = () => {
    navigate("/owner/properties");
  };

  return (
    <PropertyForm 
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      isEditing={false}
    />
  );
}
