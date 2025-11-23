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
    console.log("Form submitted with data:", data);
    
    // Temporarily disabled login check for testing
    // if (!user) {
    //   toast.error("Please log in to make a reservation");
    //   navigate("/login");
    //   return;
    // }

    setIsSubmitting(true);
    setSubmitError("");
    
    try {
      console.log("Making API request to create booking...");
      const response = await api.post(`/api/bookings`, {
        property_id: String(propertyId), // Backend expects string ObjectId
        start_date: data.startDate,
        end_date: data.endDate,
        guests: Number(data.guests)
      });
      
      console.log("Booking created successfully:", response.data);
      toast.success("Booking created successfully! Your request is pending host approval.");
      
      // Show confirmation modal
      const confirmationModal = document.createElement('div');
      confirmationModal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
      confirmationModal.innerHTML = `
        <div class="bg-white rounded-lg p-8 max-w-md mx-4 text-center">
          <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">Booking Confirmed!</h3>
          <p class="text-gray-600 mb-4">Your reservation request has been sent to the host. You'll receive a confirmation once they approve your booking.</p>
          <div class="bg-gray-50 rounded-lg p-4 mb-6">
            <p class="text-sm text-gray-600">Booking ID: #${response.data.id}</p>
            <p class="text-sm text-gray-600">Status: Pending Host Approval</p>
            <p class="text-sm text-gray-600">Total: $${response.data.total_price}</p>
          </div>
          <button onclick="this.closest('.fixed').remove()" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors">
            View My Bookings
          </button>
        </div>
      `;
      
      // Add click handler for "View My Bookings" button
      confirmationModal.querySelector('button').addEventListener('click', () => {
        window.location.href = '/traveler/dashboard';
      });
      
      document.body.appendChild(confirmationModal);
      
      // Auto-remove modal after 5 seconds
      setTimeout(() => {
        if (confirmationModal.parentNode) {
          confirmationModal.remove();
        }
      }, 5000);
      
      if (onBookingSuccess) {
        onBookingSuccess(response.data);
      }
    } catch (error) {
      console.error("Booking failed:", error);
      console.error("Error response:", error.response?.data);
      const errorMessage = error.response?.data?.message || "Failed to create booking. Please try again.";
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

      <form className="space-y-4">
        {/* Submission Error Alert */}
        <FormAlert type="error">{submitError}</FormAlert>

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
          disabled={!isFormValid()}
          onClick={async (e) => {
            e.preventDefault(); // Prevent default form submission
            e.stopPropagation();
            
            console.log("Reserve button clicked!");
            console.log("Form valid:", isFormValid());
            console.log("Form data:", { watchedStartDate, watchedEndDate, watchedGuests });
            
            if (!isFormValid()) {
              toast.error("Please fill in all required fields");
              return;
            }

            // Get form values
            const formData = {
              startDate: watchedStartDate,
              endDate: watchedEndDate,
              guests: watchedGuests
            };

            if (!formData.startDate || !formData.endDate || !formData.guests) {
              toast.error("Please fill in all required fields");
              return;
            }

            setIsSubmitting(true);
            setSubmitError("");

            try {
              const bookingData = {
                property_id: String(propertyId), // Backend expects string ObjectId
                start_date: formData.startDate,
                end_date: formData.endDate,
                guests: Number(formData.guests) || 1
              };

              console.log("Creating booking with data:", bookingData);

              const response = await api.post(`/api/bookings`, bookingData);
              
              console.log("Booking created successfully:", response.data);
              
              // Show prominent confirmation message
              const bookingStatus = response.data.status || "PENDING";
              const bookingId = response.data.id;
              const totalPrice = response.data.total_price;
              
              // Show success toast with booking details
              toast.success(
                `Booking Request Sent!`,
                {
                  description: `Your booking request has been sent to the property owner. Booking ID: #${bookingId?.slice(-8)} | Status: ${bookingStatus} | Total: $${totalPrice}. You'll be notified when the owner responds.`,
                  duration: 8000,
                }
              );
              
              // Show confirmation alert in the form
              setSubmitError(""); // Clear any errors
              
              // Show success message in a visible way
              const successMessage = `🎉 Booking Request Sent Successfully!\n\nBooking ID: #${bookingId?.slice(-8)}\nStatus: ${bookingStatus}\nTotal Price: $${totalPrice}\n\nYour request has been sent to the property owner. They will review and respond soon.`;
              
              // Use alert for immediate visibility
              setTimeout(() => {
                alert(successMessage);
                if (onBookingSuccess) {
                  onBookingSuccess(response.data);
                } else {
                  navigate("/traveler/trips");
                }
              }, 500);
            } catch (error) {
              console.error("Booking creation failed:", error);
              console.error("Error response:", error.response?.data);
              const errorMessage = error.response?.data?.detail || 
                                 (Array.isArray(error.response?.data?.detail) 
                                   ? error.response.data.detail.map(e => e.msg || e).join(", ")
                                   : error.response?.data?.message) ||
                                 "Failed to create booking. Please try again.";
              setSubmitError(errorMessage);
              toast.error(errorMessage);
            } finally {
              setIsSubmitting(false);
            }
          }}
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
