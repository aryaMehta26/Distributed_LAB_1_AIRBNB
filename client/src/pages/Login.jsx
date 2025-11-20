import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../app/auth";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { loginSchema } from "../lib/validators";
import { useState, useEffect } from "react";
import Field from "../components/Forms/Field";
import FormAlert from "../components/Forms/FormAlert";
import SubmitButton from "../components/Forms/SubmitButton";

export default function Login(){
  const { register, handleSubmit, formState:{ errors, isSubmitting } } = useForm({ 
    resolver: zodResolver(loginSchema)
  });
  const { login } = useAuth();
  const navigate = useNavigate();
  const [rememberMe, setRememberMe] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Load remembered email on component mount
  useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      setRememberMe(true);
      // Set the email value in the form
      const emailInput = document.getElementById("email");
      if (emailInput) {
        emailInput.value = rememberedEmail;
      }
    }
  }, []);

  async function onSubmit(values){
    setSubmitError("");
    try{
      const user = await login(values);
      
      // Handle remember me functionality
      if (rememberMe) {
        localStorage.setItem("rememberedEmail", values.email);
      } else {
        localStorage.removeItem("rememberedEmail");
      }
      
      toast.success(`Welcome back, ${user.name || "User"}!`);
      
      // Route based on user role
      if (user.role === "OWNER") {
        navigate("/owner/dashboard");
      } else {
        navigate("/traveler/dashboard");
      }
    } catch(e) { 
      // Redux thunk errors are thrown as strings when using rejectWithValue
      // Check if it's a string first, then check for error object properties
      let errorMessage = "Login failed. Please check your credentials and try again.";
      
      if (typeof e === 'string') {
        errorMessage = e;
      } else if (e?.response?.data?.detail) {
        errorMessage = e.response.data.detail;
      } else if (e?.response?.data?.message) {
        errorMessage = e.response.data.message;
      } else if (e?.message) {
        errorMessage = e.message;
      }
      
      console.error("Login error details:", e);
      setSubmitError(errorMessage);
      toast.error(errorMessage); 
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-center text-gray-900">Welcome back</h1>
          <p className="mt-2 text-center text-sm text-gray-600">
            Sign in to your account to continue
          </p>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
          {/* Submission Error Alert */}
          <FormAlert type="error">{submitError}</FormAlert>
          
          <div className="space-y-4">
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
                autoComplete="email"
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
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                  Remember me
                </label>
              </div>
              <div className="text-sm">
                <a href="#" className="font-medium text-red-600 hover:text-red-500">
                  Forgot your password?
                </a>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <SubmitButton
            isLoading={isSubmitting}
            disabled={isSubmitting}
          >
            Sign in
          </SubmitButton>

          {/* Signup Link */}
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{" "}
              <a href="/signup" className="font-medium text-red-600 hover:text-red-500">
                Sign up here
              </a>
            </p>
          </div>

          {/* Demo Credentials Info */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-sm font-medium text-blue-800 mb-2">Demo Credentials</h3>
            <div className="text-xs text-blue-700 space-y-1">
              <p><strong>Traveler:</strong> john.traveler@example.com / password123</p>
              <p><strong>Traveler:</strong> jane.explorer@example.com / password123</p>
              <p><strong>Owner:</strong> alice.owner@example.com / password123</p>
              <p><strong>Owner:</strong> bob.host@example.com / password123</p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
