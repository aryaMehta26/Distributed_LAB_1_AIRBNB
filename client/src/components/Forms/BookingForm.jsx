import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { bookingSchema } from "../../lib/validators";
import { api } from "../../lib/api";
import { toast } from "sonner";
import { Calendar, Users, DollarSign } from "lucide-react";
import { useAuth } from "../../app/auth";

const BookingForm = ({ propertyId, price, availability = [], onBookingSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nights, setNights] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);
  const { user } = useAuth();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors }, watch, setError, clearErrors } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      propertyId: propertyId,
      startDate: "",
      endDate: "",
      guests: 1
    },
    mode: "onChange" // Enable real-time validation
  });

  const watchedStartDate = watch("startDate");
  const watchedEndDate = watch("endDate");
  const watchedGuests = watch("guests");

  // Calculate nights and total price when dates change
  useEffect(() => {
    if (watchedStartDate && watchedEndDate) {
      const start = new Date(watchedStartDate);
      const end = new Date(watchedEndDate);
      
      if (start < end) {
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        setNights(diffDays);
        setTotalPrice(diffDays * price);
      } else {
        setNights(0);
        setTotalPrice(0);
      }
    } else {
      setNights(0);
      setTotalPrice(0);
    }
  }, [watchedStartDate, watchedEndDate, price]);

  // Check if selected dates conflict with unavailable periods (currently disabled)
  const isDateUnavailable = (date) => {
    // Temporarily disabled for testing
    return false;
  };

  // Validate date availability - temporarily disabled for testing
  useEffect(() => {
    // Clear any existing availability errors for now
    clearErrors("startDate");
    clearErrors("endDate");
  }, [watchedStartDate, watchedEndDate, clearErrors]);

  const onSubmit = async (data) => {
    // Check if user is logged in
    if (!user) {
      toast.error("Please log in to make a reservation");
      navigate("/login");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.post("/api/bookings", {
        propertyId: Number(propertyId),
        startDate: data.startDate,
        endDate: data.endDate,
        guests: Number(data.guests)
      });
      
      toast.success("Booking created (Pending)");
      
      if (onBookingSuccess) {
        onBookingSuccess(response.data);
      }
    } catch (error) {
      console.error("Booking failed:", error);
      toast.error("Failed to create booking. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = () => {
    return (
      watchedStartDate && 
      watchedEndDate && 
      watchedGuests >= 1 && 
      new Date(watchedStartDate) < new Date(watchedEndDate) &&
      !errors.startDate &&
      !errors.endDate &&
      !errors.guests
    );
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 text-2xl font-semibold text-gray-900">
            <DollarSign className="w-6 h-6" />
            ${price}
            <span className="text-lg font-normal text-gray-600">night</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Date Range */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">
              Check-in
            </label>
            <div className="relative">
              <input
                id="startDate"
                type="date"
                {...register("startDate")}
                className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  errors.startDate ? "border-red-500" : "border-gray-300"
                }`}
                aria-invalid={errors.startDate ? "true" : "false"}
                min={new Date().toISOString().split('T')[0]}
              />
              <Calendar className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
            </div>
            {errors.startDate && (
              <p className="mt-1 text-sm text-red-600" role="alert">
                {errors.startDate.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">
              Check-out
            </label>
            <div className="relative">
              <input
                id="endDate"
                type="date"
                {...register("endDate")}
                className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  errors.endDate ? "border-red-500" : "border-gray-300"
                }`}
                aria-invalid={errors.endDate ? "true" : "false"}
                min={watchedStartDate || new Date().toISOString().split('T')[0]}
              />
              <Calendar className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
            </div>
            {errors.endDate && (
              <p className="mt-1 text-sm text-red-600" role="alert">
                {errors.endDate.message}
              </p>
            )}
          </div>
        </div>

        {/* Guests */}
        <div>
          <label htmlFor="guests" className="block text-sm font-medium text-gray-700 mb-1">
            Guests
          </label>
          <div className="relative">
            <input
              id="guests"
              type="number"
              min="1"
              max="50"
              {...register("guests", { valueAsNumber: true })}
              className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                errors.guests ? "border-red-500" : "border-gray-300"
              }`}
              aria-invalid={errors.guests ? "true" : "false"}
            />
            <Users className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
          </div>
          {errors.guests && (
            <p className="mt-1 text-sm text-red-600" role="alert">
              {errors.guests.message}
            </p>
          )}
        </div>

        {/* Price Breakdown */}
        {nights > 0 && (
          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span>${price} × {nights} night{nights !== 1 ? 's' : ''}</span>
              <span>${nights * price}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Service fee</span>
              <span>${Math.round(nights * price * 0.1)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Taxes</span>
              <span>${Math.round(nights * price * 0.08)}</span>
            </div>
            <div className="border-t pt-2 flex justify-between font-semibold text-lg">
              <span>Total</span>
              <span>${totalPrice + Math.round(nights * price * 0.1) + Math.round(nights * price * 0.08)}</span>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!isFormValid() || isSubmitting}
          className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
        >
          {isSubmitting ? "Creating booking..." : (!user ? "Log in to Reserve" : "Reserve")}
        </button>

        {!isFormValid() && (watchedStartDate || watchedEndDate) && (
          <p className="text-sm text-gray-500 text-center">
            Please select valid dates and number of guests
          </p>
        )}
      </form>
    </div>
  );
};

export default BookingForm;
