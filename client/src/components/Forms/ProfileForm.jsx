import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useRef, useEffect } from "react";
import { travelerProfileSchema } from "../../lib/validators";
import CountrySelect from "../Form/CountrySelect";
import LanguageMultiSelect from "../Form/LanguageMultiSelect";

// Mock image upload function
const uploadImage = async (file) => {
  // Simulate upload delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Return a mock URL
  return {
    url: URL.createObjectURL(file)
  };
};

const ProfileForm = ({ initial = {}, onSubmit, onCancel }) => {
  const { register, handleSubmit, formState: { errors, isSubmitting }, setValue, watch, reset } = useForm({
    resolver: zodResolver(travelerProfileSchema),
    defaultValues: {
      name: initial.name || "",
      email: initial.email || "",
      phone: initial.phone || "",
      about: initial.about || "",
      city: initial.city || "",
      country: initial.country || "",
      state: initial.state || "",
      languages: initial.languages || [],
      gender: initial.gender || "",
      avatar_url: initial.avatar_url || ""
    }
  });

  const [avatarPreview, setAvatarPreview] = useState(initial.avatar_url || "");
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  
  // Watch languages field for custom handling
  const languages = watch("languages") || [];

  // Reset form when initial data changes
  useEffect(() => {
    if (initial) {
      reset({
        name: initial.name || "",
        email: initial.email || "",
        phone: initial.phone || "",
        about: initial.about || "",
        city: initial.city || "",
        country: initial.country || "",
        state: initial.state || "",
        languages: initial.languages || [],
        gender: initial.gender || "",
        avatar_url: initial.avatar_url || ""
      });
      setAvatarPreview(initial.avatar_url || "");
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }, [initial, reset]);

  const handleLanguagesChange = (newLanguages) => {
    setValue("languages", newLanguages, { shouldValidate: true });
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      
      // Create local preview immediately
      const previewUrl = URL.createObjectURL(file);
      setAvatarPreview(previewUrl);
    }
  };

  const handleFormSubmit = async (values) => {
    try {
      let avatarUrl = values.avatar_url;
      
      // If a new file was selected, upload it
      if (selectedFile) {
        const uploadResult = await uploadImage(selectedFile);
        avatarUrl = uploadResult.url;
      }
      
      // Include avatar_url in the payload
      const payload = {
        ...values,
        avatar_url: avatarUrl
      };
      
      await onSubmit(payload);
    } catch (error) {
      console.error("Profile update failed:", error);
    }
  };

  const handleReset = () => {
    reset();
    setAvatarPreview(initial.avatar_url || "");
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Edit Profile</h1>
      
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Avatar Section */}
        <div className="flex items-center space-x-6">
          <div className="relative">
            <img
              src={avatarPreview || "/default-avatar.png"}
              alt="Profile"
              className="w-24 h-24 rounded-full object-cover border-4 border-gray-200"
              onError={(e) => {
                e.target.src = "https://via.placeholder.com/96x96/cccccc/666666?text=No+Photo";
              }}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900">Profile Photo</h3>
            <p className="text-sm text-gray-500">Click to upload a new photo</p>
            <p className="text-xs text-gray-400">JPG, PNG up to 2MB</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Name Field */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Full Name *
            </label>
            <input
              id="name"
              type="text"
              {...register("name")}
              className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                errors.name ? "border-red-500" : "border-gray-300"
              }`}
              aria-invalid={errors.name ? "true" : "false"}
              placeholder="Enter your full name"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600" role="alert">
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Email Field */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <input
              id="email"
              type="email"
              {...register("email")}
              className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent bg-gray-50 ${
                errors.email ? "border-red-500" : "border-gray-300"
              }`}
              aria-invalid={errors.email ? "true" : "false"}
              placeholder="Enter your email address"
              readOnly
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600" role="alert">
                {errors.email.message}
              </p>
            )}
            <p className="mt-1 text-xs text-gray-500">Email cannot be changed</p>
          </div>

          {/* Phone Field */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              {...register("phone")}
              className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                errors.phone ? "border-red-500" : "border-gray-300"
              }`}
              aria-invalid={errors.phone ? "true" : "false"}
              placeholder="+1 (555) 123-4567"
            />
            {errors.phone && (
              <p className="mt-1 text-sm text-red-600" role="alert">
                {errors.phone.message}
              </p>
            )}
          </div>

          {/* City Field */}
          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
              City *
            </label>
            <input
              id="city"
              type="text"
              {...register("city")}
              className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                errors.city ? "border-red-500" : "border-gray-300"
              }`}
              aria-invalid={errors.city ? "true" : "false"}
              placeholder="Enter your city"
            />
            {errors.city && (
              <p className="mt-1 text-sm text-red-600" role="alert">
                {errors.city.message}
              </p>
            )}
          </div>

          {/* Country Field */}
          <div>
            <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
              Country *
            </label>
            <CountrySelect
              {...register("country")}
              className={errors.country ? "border-red-500" : "border-gray-300"}
              aria-invalid={errors.country ? "true" : "false"}
            />
            {errors.country && (
              <p className="mt-1 text-sm text-red-600" role="alert">
                {errors.country.message}
              </p>
            )}
          </div>

          {/* State Field */}
          <div>
            <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
              State/Province *
            </label>
            <input
              id="state"
              type="text"
              {...register("state")}
              className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                errors.state ? "border-red-500" : "border-gray-300"
              }`}
              aria-invalid={errors.state ? "true" : "false"}
              placeholder="e.g., CA, NY, ON"
              maxLength={2}
              style={{ textTransform: 'uppercase' }}
            />
            {errors.state && (
              <p className="mt-1 text-sm text-red-600" role="alert">
                {errors.state.message}
              </p>
            )}
          </div>
        </div>

        {/* About Field */}
        <div>
          <label htmlFor="about" className="block text-sm font-medium text-gray-700 mb-1">
            About You
          </label>
          <textarea
            id="about"
            rows={4}
            {...register("about")}
            className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none ${
              errors.about ? "border-red-500" : "border-gray-300"
            }`}
            aria-invalid={errors.about ? "true" : "false"}
            placeholder="Tell us a bit about yourself..."
          />
          {errors.about && (
            <p className="mt-1 text-sm text-red-600" role="alert">
              {errors.about.message}
            </p>
          )}
        </div>

        {/* Languages Field */}
        <div>
          <label htmlFor="languages" className="block text-sm font-medium text-gray-700 mb-1">
            Languages *
          </label>
          <LanguageMultiSelect
            value={languages}
            onChange={handleLanguagesChange}
            className={errors.languages ? "border-red-500" : ""}
          />
          {errors.languages && (
            <p className="mt-1 text-sm text-red-600" role="alert">
              {errors.languages.message}
            </p>
          )}
        </div>

        {/* Gender Field */}
        <div>
          <fieldset>
            <legend className="block text-sm font-medium text-gray-700 mb-2">
              Gender *
            </legend>
            <div className="space-y-2">
              {[
                { value: "MALE", label: "Male" },
                { value: "FEMALE", label: "Female" },
                { value: "OTHER", label: "Other" }
              ].map((option) => (
                <label key={option.value} className="flex items-center">
                  <input
                    type="radio"
                    value={option.value}
                    {...register("gender")}
                    className="mr-2 text-red-600 focus:ring-red-500"
                    aria-invalid={errors.gender ? "true" : "false"}
                  />
                  <span className="text-sm text-gray-700">{option.label}</span>
                </label>
              ))}
            </div>
            {errors.gender && (
              <p className="mt-1 text-sm text-red-600" role="alert">
                {errors.gender.message}
              </p>
            )}
          </fieldset>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-6">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? "Saving..." : "Save Changes"}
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

export default ProfileForm;
