import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { bookingSchema } from "../../lib/validators";
import { api } from "../../lib/api";
import { toast } from "sonner";
import { Calendar, Users, DollarSign } from "lucide-react";
import { useAuth } from "../../app/auth";
import Field from "./Field";
import FormAlert from "./FormAlert";
import SubmitButton from "./SubmitButton";

const BookingForm = ({ propertyId, price, availability = [], onBookingSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nights, setNights] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);
  const [submitError, setSubmitError] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors }, watch, setValue, clearErrors } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      propertyId: String(propertyId),
      startDate: "",
      endDate: "",
      guests: 1
    },
    mode: "onChange" // Enable real-time validation
  });

  useEffect(() => {
    setValue("propertyId", propertyId);
  }, [propertyId, setValue]);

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
    if (!user) {
      toast.error("Please log in to make a reservation");
      navigate("/login");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");
    
    try {
      const bookingData = {
        property_id: String(propertyId),
        start_date: data.startDate,
        end_date: data.endDate,
        guests: Number(data.guests) || 1
      };

      const response = await api.post(`/api/bookings`, bookingData);
      
      toast.success("Booking created successfully! Your request is pending host approval.");
      
      if (onBookingSuccess) {
        onBookingSuccess(response.data);
      } else {
        // Navigate to trips page after a short delay
        setTimeout(() => {
          navigate("/traveler/trips");
        }, 1500);
      }
    } catch (error) {
      console.error("Booking failed:", error);
      console.error("Error response:", error.response?.data);
      
      const errorDetail = error.response?.data?.detail;
      let errorMessage = "Failed to create booking. Please try again.";
      
      if (typeof errorDetail === 'string') {
        errorMessage = errorDetail;
      } else if (Array.isArray(errorDetail)) {
        errorMessage = errorDetail.map(e => e.msg || e.loc?.join('.') || String(e)).join(', ');
      } else if (errorDetail) {
        errorMessage = String(errorDetail);
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      setSubmitError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = () => {
    const valid = (
      watchedStartDate && 
      watchedEndDate && 
      watchedGuests >= 1 && 
      new Date(watchedStartDate) < new Date(watchedEndDate) &&
      !errors.startDate &&
      !errors.endDate &&
      !errors.guests
    );
    console.log("Form validation:", {
      watchedStartDate,
      watchedEndDate,
      watchedGuests,
      errors,
      valid
    });
    return valid;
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
        {/* Submission Error Alert */}
        {submitError && (
          <FormAlert type="error">{submitError}</FormAlert>
        )}

        {/* Date Range */}
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Check-in"
            type="date"
            error={errors.startDate?.message}
            required
          >
            <input
              {...register("startDate")}
              type="date"
              className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                errors.startDate ? "border-red-500" : "border-gray-300 hover:border-gray-400"
              }`}
              min={new Date().toISOString().split('T')[0]}
            />
            <Calendar className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
          </Field>

          <Field
            label="Check-out"
            type="date"
            error={errors.endDate?.message}
            required
          >
            <input
              {...register("endDate")}
              type="date"
              className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                errors.endDate ? "border-red-500" : "border-gray-300 hover:border-gray-400"
              }`}
              min={watchedStartDate || new Date().toISOString().split('T')[0]}
            />
            <Calendar className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
          </Field>
        </div>

        {/* Guests */}
        <Field
          label="Guests"
          type="number"
          error={errors.guests?.message}
          required
        >
          <input
            {...register("guests", { valueAsNumber: true })}
            type="number"
            min="1"
            max="50"
            className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${
              errors.guests ? "border-red-500" : "border-gray-300 hover:border-gray-400"
            }`}
          />
          <Users className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
        </Field>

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
        <SubmitButton
          type="submit"
          isLoading={isSubmitting}
          disabled={!isFormValid() || isSubmitting}
        >
          Reserve
        </SubmitButton>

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
