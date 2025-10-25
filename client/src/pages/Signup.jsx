import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../app/auth";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { signupSchema } from "../lib/validators";
import CountrySelect from "../components/Form/CountrySelect";
import LanguageMultiSelect from "../components/Form/LanguageMultiSelect";
import Field from "../components/Forms/Field";
import FormAlert from "../components/Forms/FormAlert";
import SubmitButton from "../components/Forms/SubmitButton";

export default function Signup(){
  const [searchParams] = useSearchParams();
  const roleFromUrl = searchParams.get("role");
  const [submitError, setSubmitError] = useState("");
  
  const { register, handleSubmit, formState:{ errors, isSubmitting }, setValue, watch } = useForm({ 
    resolver: zodResolver(signupSchema),
    defaultValues: {
      role: roleFromUrl === "OWNER" ? "OWNER" : "TRAVELER"
    }
  });
  const { signup } = useAuth();
  const navigate = useNavigate();

  // Watch languages field for custom handling
  const languages = watch("languages") || [];

  async function onSubmit(values){
    setSubmitError("");
    try{ 
      await signup(values); 
      toast.success("Account created successfully! Please log in.");
      navigate("/login");
    }
    catch(e){ 
      const errorMessage = e.response?.data?.message || "Signup failed. Please try again.";
      setSubmitError(errorMessage);
      toast.error(errorMessage); 
    }
  }

  const handleLanguagesChange = (newLanguages) => {
    setValue("languages", newLanguages, { shouldValidate: true });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-center text-gray-900">Create your account</h1>
          <p className="mt-2 text-center text-sm text-gray-600">
            Join our community of travelers and hosts
          </p>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
          {/* Submission Error Alert */}
          <FormAlert type="error">{submitError}</FormAlert>
          
          <div className="space-y-4">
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
                className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  errors.email ? "border-red-500" : "border-gray-300"
                }`}
                aria-invalid={errors.email ? "true" : "false"}
                placeholder="Enter your email address"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password *
              </label>
              <input
                id="password"
                type="password"
                {...register("password")}
                className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  errors.password ? "border-red-500" : "border-gray-300"
                }`}
                aria-invalid={errors.password ? "true" : "false"}
                placeholder="Create a secure password"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {errors.password.message}
                </p>
              )}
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

            {/* About Field */}
            <div>
              <label htmlFor="about" className="block text-sm font-medium text-gray-700 mb-1">
                About You
              </label>
              <textarea
                id="about"
                rows={3}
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

            {/* Role Field */}
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                Account Type *
              </label>
              <select
                id="role"
                {...register("role")}
                className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  errors.role ? "border-red-500" : "border-gray-300"
                }`}
                aria-invalid={errors.role ? "true" : "false"}
              >
                <option value="TRAVELER">Traveler - I want to book stays</option>
                <option value="OWNER">Owner - I want to host properties</option>
              </select>
              {errors.role && (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {errors.role.message}
                </p>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <SubmitButton
            isLoading={isSubmitting}
            disabled={isSubmitting}
          >
            Create Account
          </SubmitButton>

          {/* Login Link */}
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <a href="/login" className="font-medium text-red-600 hover:text-red-500">
                Sign in here
              </a>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
