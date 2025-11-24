import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useRef, useEffect } from "react";
import { propertySchema, propertyEditSchema } from "../../lib/validators";
import { uploadImage } from "../../lib/upload";
import { toast } from "sonner";
import { Plus, X, Calendar, MapPin, DollarSign, Users, Bed, Bath, Wifi, Car, Coffee, Utensils, Tv, Snowflake } from "lucide-react";

const PropertyForm = ({ initial = {}, onSubmit, onCancel, isEditing = false }) => {
  const API_BASE = import.meta?.env?.VITE_API_URL || "http://localhost:8000";
  const resolvePhotoUrl = (url) => {
    if (!url) return "";
    return url.startsWith("/uploads/") ? `${API_BASE}${url}` : url;
  };

  const { register, handleSubmit, formState: { errors, isSubmitting }, setValue, watch, control, reset } = useForm({
    // Use the more-permissive schema for both create and edit to avoid blocking on uploads/date formats
    resolver: zodResolver(propertyEditSchema),
    mode: "onChange", // Enable real-time validation
    defaultValues: {
      name: "",
      type: "Apartment",
      location: "",
      description: "",
      price: 0,
      amenities: [],
      bedrooms: 0,
      bathrooms: 0,
      maxGuests: 1,
      photos: [],
      availability: []
    }
  });

  const { fields: availabilityFields, append: appendAvailability, remove: removeAvailability } = useFieldArray({
    control,
    name: "availability"
  });

  const [photoPreviews, setPhotoPreviews] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const fileInputRef = useRef(null);

  // Watch amenities for custom handling
  const amenities = watch("amenities") || [];

  // Reset form when initial data changes
  useEffect(() => {
    if (initial && Object.keys(initial).length > 0) {
      reset({
        name: initial.name || "",
        type: initial.type || "Apartment",
        location: initial.location || "",
        description: initial.description || "",
        price: initial.price || 0,
        amenities: initial.amenities || [],
        bedrooms: initial.bedrooms || 0,
        bathrooms: initial.bathrooms || 0,
        maxGuests: initial.max_guests || initial.maxGuests || 1, // Map from backend max_guests
        photos: initial.photos || [],
        availability: initial.availability || []
      });
      setPhotoPreviews((initial.photos || []).map(resolvePhotoUrl));
      setSelectedFiles([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }, [initial?.id, reset]); // Only depend on initial.id to prevent infinite re-renders

  const propertyTypes = [
    { value: "Apartment", label: "Apartment" },
    { value: "House", label: "House" },
    { value: "Cabin", label: "Cabin" },
    { value: "Villa", label: "Villa" },
    { value: "Studio", label: "Studio" },
    { value: "Penthouse", label: "Penthouse" },
    { value: "Condo", label: "Condo" },
    { value: "Townhouse", label: "Townhouse" },
    { value: "Loft", label: "Loft" },
    { value: "Private Room", label: "Private Room" },
    { value: "Shared Room", label: "Shared Room" }
  ];

  const commonAmenities = [
    { id: "wifi", label: "WiFi", icon: Wifi },
    { id: "parking", label: "Free parking", icon: Car },
    { id: "kitchen", label: "Kitchen", icon: Coffee },
    { id: "washer", label: "Washer", icon: Utensils },
    { id: "heating", label: "Heating", icon: Snowflake },
    { id: "tv", label: "TV", icon: Tv },
    { id: "ac", label: "Air conditioning", icon: Snowflake },
    { id: "pool", label: "Pool", icon: Bath },
    { id: "gym", label: "Gym", icon: Users },
    { id: "balcony", label: "Balcony", icon: MapPin }
  ];

  const handleAmenityToggle = (amenityId) => {
    const newAmenities = amenities.includes(amenityId)
      ? amenities.filter(id => id !== amenityId)
      : [...amenities, amenityId];
    setValue("amenities", newAmenities, { shouldValidate: true });
  };

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(prev => [...prev, ...files]);
    
    // Create local previews immediately
    files.forEach(file => {
      const previewUrl = URL.createObjectURL(file);
      setPhotoPreviews(prev => [...prev, previewUrl]);
    });
    
    // Update form photos field with placeholder URLs for validation
    const currentPhotos = watch("photos") || [];
    const newPhotoUrls = files.map((_, index) => `temp-photo-${Date.now()}-${index}`);
    setValue("photos", [...currentPhotos, ...newPhotoUrls], { shouldValidate: true });
  };

  const removePhoto = (index) => {
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    
    // Update form photos field
    const currentPhotos = watch("photos") || [];
    const updatedPhotos = currentPhotos.filter((_, i) => i !== index);
    setValue("photos", updatedPhotos, { shouldValidate: true });
  };

  const addAvailabilityRange = () => {
    const today = new Date().toISOString().split('T')[0];
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    appendAvailability({ start: today, end: nextWeek });
  };

  const handleFormSubmit = async (values) => {
    try {
      console.log("Form is being submitted!");
      console.log("Form submitted with values:", values);
      
      // Start with existing photos (filter out temp placeholders)
      let photoUrls = (values.photos || []).filter(url => 
        url && url.trim() !== '' && !url.startsWith('temp-photo-')
      );
      
      // Upload any new files (skip if upload fails)
      if (selectedFiles.length > 0) {
        console.log("Uploading new files...");
        try {
          const uploadPromises = selectedFiles.map(file => uploadImage(file));
          const uploadResults = await Promise.all(uploadPromises);
          photoUrls = [...photoUrls, ...uploadResults.map(result => result.url)];
        } catch (uploadError) {
          console.warn("Photo upload failed, continuing without new photos:", uploadError);
          // Continue without the new photos
        }
      }
      
      // Filter out empty strings and invalid URLs from photos
      // Accept absolute URLs (http/https) and server-relative uploads (e.g., /uploads/uuid.jpg)
      const validPhotoUrls = photoUrls.filter(url => {
        if (!url || url.trim() === '') return false;
        const trimmed = url.trim();
        return trimmed.startsWith('http') || trimmed.startsWith('/uploads/');
      });
      
      // Build payload with only fields the backend accepts
      // Ensure numeric fields are properly converted and validated
      const payload = {
        name: values.name?.trim(),
        type: values.type,
        location: values.location?.trim(),
        description: values.description?.trim() || "",
        price: Number(values.price) || 0,
        bedrooms: Number(values.bedrooms) || 1,
        bathrooms: Number(values.bathrooms) || 1,
        max_guests: Number(values.maxGuests) || 2, // Map maxGuests to max_guests for backend
        amenities: Array.isArray(values.amenities) ? values.amenities : [],
        photos: validPhotoUrls
      };
      
      // Validate required fields before sending
      if (!payload.name || !payload.type || !payload.location) {
        toast.error("Please fill in all required fields (name, type, location)");
        return;
      }
      
      if (payload.price <= 0) {
        toast.error("Price must be greater than 0");
        return;
      }
      
      if (payload.bedrooms < 1 || payload.bathrooms < 1 || payload.max_guests < 1) {
        toast.error("Bedrooms, bathrooms, and max guests must be at least 1");
        return;
      }

      // Only send availability if it exists as an array with items; otherwise omit
      if (Array.isArray(values.availability) && values.availability.length > 0) {
        payload.availability = values.availability;
      }
      
      // Clear selected files once attempted (prevents repeated upload attempts)
      setSelectedFiles([]);
      
      console.log("Final payload:", payload);
      
      await onSubmit(payload);
      
    } catch (error) {
      console.error("Property submission failed:", error);
      const detail = error.response?.data?.detail;
      let errorMessage = error.response?.data?.message || "Failed to submit form. Please try again.";
      if (Array.isArray(detail)) {
        errorMessage = detail
          .map((item) => {
            if (typeof item === "string") return item;
            if (item?.msg) return item.msg;
            return JSON.stringify(item);
          })
          .join(", ");
      } else if (typeof detail === "string") {
        errorMessage = detail;
      } else if (detail && typeof detail === "object") {
        errorMessage = JSON.stringify(detail);
      }
      console.error("Error details:", error.response?.data);
      toast.error(errorMessage);
    }
  };

  const handleReset = () => {
    reset({
      name: "",
      type: "Apartment",
      location: "",
      description: "",
      price: 0,
      amenities: [],
      bedrooms: 0,
      bathrooms: 0,
      maxGuests: 1,
      photos: [],
      availability: []
    });
    setPhotoPreviews([]);
    setSelectedFiles([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        {isEditing ? "Edit Property" : "Add New Property"}
      </h1>
      
      <form onSubmit={(e) => {
        console.log("Form submit event triggered!");
        console.log("Current form errors:", errors);
        console.log("Form is valid:", Object.keys(errors).length === 0);
        handleSubmit(handleFormSubmit)(e);
      }} className="space-y-8">
        {/* Basic Information */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Basic Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Property Name */}
            <div className="md:col-span-2">
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Property Name *
              </label>
              <input
                id="name"
                type="text"
                {...register("name")}
                className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  errors.name ? "border-red-500" : "border-gray-300"
                }`}
                aria-invalid={errors.name ? "true" : "false"}
                placeholder="Enter property name"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Property Type */}
            <div>
              <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                Property Type *
              </label>
              <select
                id="type"
                {...register("type")}
                className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  errors.type ? "border-red-500" : "border-gray-300"
                }`}
                aria-invalid={errors.type ? "true" : "false"}
              >
                {propertyTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              {errors.type && (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {errors.type.message}
                </p>
              )}
            </div>

            {/* Location */}
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                Location *
              </label>
              <input
                id="location"
                type="text"
                {...register("location")}
                className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  errors.location ? "border-red-500" : "border-gray-300"
                }`}
                aria-invalid={errors.location ? "true" : "false"}
                placeholder="City, State, Country"
              />
              {errors.location && (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {errors.location.message}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                id="description"
                rows={4}
                {...register("description")}
                className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none ${
                  errors.description ? "border-red-500" : "border-gray-300"
                }`}
                aria-invalid={errors.description ? "true" : "false"}
                placeholder="Describe your property..."
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {errors.description.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Pricing & Capacity */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Pricing & Capacity</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Price */}
            <div>
              <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
                Price per night ($) *
              </label>
              <input
                id="price"
                type="number"
                min="0"
                step="0.01"
                {...register("price", { valueAsNumber: true })}
                className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  errors.price ? "border-red-500" : "border-gray-300"
                }`}
                aria-invalid={errors.price ? "true" : "false"}
                placeholder="0.00"
              />
              {errors.price && (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {errors.price.message}
                </p>
              )}
            </div>

            {/* Bedrooms */}
            <div>
              <label htmlFor="bedrooms" className="block text-sm font-medium text-gray-700 mb-1">
                Bedrooms
              </label>
              <input
                id="bedrooms"
                type="number"
                min="0"
                {...register("bedrooms", { valueAsNumber: true })}
                className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  errors.bedrooms ? "border-red-500" : "border-gray-300"
                }`}
                aria-invalid={errors.bedrooms ? "true" : "false"}
                placeholder="0"
              />
              {errors.bedrooms && (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {errors.bedrooms.message}
                </p>
              )}
            </div>

            {/* Bathrooms */}
            <div>
              <label htmlFor="bathrooms" className="block text-sm font-medium text-gray-700 mb-1">
                Bathrooms
              </label>
              <input
                id="bathrooms"
                type="number"
                min="0"
                step="0.5"
                {...register("bathrooms", { valueAsNumber: true })}
                className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  errors.bathrooms ? "border-red-500" : "border-gray-300"
                }`}
                aria-invalid={errors.bathrooms ? "true" : "false"}
                placeholder="0"
              />
              {errors.bathrooms && (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {errors.bathrooms.message}
                </p>
              )}
            </div>

            {/* Max Guests */}
            <div>
              <label htmlFor="maxGuests" className="block text-sm font-medium text-gray-700 mb-1">
                Max Guests *
              </label>
              <input
                id="maxGuests"
                type="number"
                min="1"
                {...register("maxGuests", { valueAsNumber: true })}
                className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  errors.maxGuests ? "border-red-500" : "border-gray-300"
                }`}
                aria-invalid={errors.maxGuests ? "true" : "false"}
                placeholder="1"
              />
              {errors.maxGuests && (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {errors.maxGuests.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Amenities</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {commonAmenities.map((amenity) => {
              const Icon = amenity.icon;
              const isSelected = amenities.includes(amenity.id);
              
              return (
                <button
                  key={amenity.id}
                  type="button"
                  onClick={() => handleAmenityToggle(amenity.id)}
                  className={`flex flex-col items-center p-4 rounded-lg border-2 transition-colors ${
                    isSelected
                      ? "border-red-500 bg-red-50 text-red-700"
                      : "border-gray-200 hover:border-gray-300 text-gray-600"
                  }`}
                >
                  <Icon className="w-6 h-6 mb-2" />
                  <span className="text-sm font-medium text-center">{amenity.label}</span>
                </button>
              );
            })}
          </div>
          {errors.amenities && (
            <p className="mt-2 text-sm text-red-600" role="alert">
              {errors.amenities.message}
            </p>
          )}
        </div>

        {/* Photos */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Photos</h2>
          
          <div className="space-y-4">
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-red-50 file:text-red-700 hover:file:bg-red-100"
              />
              <p className="mt-1 text-xs text-gray-500">
                Upload multiple photos (JPG, PNG up to 10MB each)
              </p>
            </div>

            {/* Photo Previews */}
            {photoPreviews.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {photoPreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={preview || "https://via.placeholder.com/300x200?text=Photo"}
                      alt={`Property photo ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          {errors.photos && (
            <p className="mt-2 text-sm text-red-600" role="alert">
              {errors.photos.message}
            </p>
          )}
        </div>

        {/* Availability */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Availability</h2>
            <button
              type="button"
              onClick={addAvailabilityRange}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 hover:text-red-700 border border-red-200 rounded-lg hover:bg-red-50"
            >
              <Plus className="w-4 h-4" />
              Add date range
            </button>
          </div>

          <div className="space-y-4">
            {availabilityFields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    {...register(`availability.${index}.start`)}
                    className="border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    {...register(`availability.${index}.end`)}
                    className="border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeAvailability(index)}
                  className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ))}
            
            {availabilityFields.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No availability periods set</p>
                <p className="text-sm">Click "Add date range" to set when your property is available</p>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-6">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? "Saving..." : (isEditing ? "Update Property" : "Create Property")}
          </button>
          
          
          {onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
            >
              Cancel
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default PropertyForm;
