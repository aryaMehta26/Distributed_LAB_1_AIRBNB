import { z } from "zod";

// Phone number validation - supports E.164 format or simple US format
const phoneRegex = /^(\+1[2-9]\d{2}[2-9]\d{2}\d{4}|[2-9]\d{2}[2-9]\d{2}\d{4}|\d{10})$/;

// Country codes validation - ISO alpha-2 format
const countryCodeRegex = /^[A-Z]{2}$/;

// State validation - 2 letter abbreviation
const stateRegex = /^[A-Z]{2}$/;

// Signup schema for new user registration
export const signupSchema = z.object({
  name: z.string()
    .min(2, "Name must be at least 2 characters long")
    .max(100, "Name must be less than 100 characters"),
  
  email: z.string()
    .email("Please enter a valid email address"),
  
  password: z.string()
    .min(6, "Password must be at least 6 characters long")
    .max(100, "Password must be less than 100 characters"),
  
  phone: z.string()
    .regex(phoneRegex, "Please enter a valid phone number (e.g., +1234567890 or 1234567890)")
    .optional(),
  
  about: z.string()
    .max(500, "About section must be less than 500 characters")
    .optional(),
  
  city: z.string()
    .min(2, "City must be at least 2 characters long")
    .max(100, "City must be less than 100 characters"),
  
  country: z.string()
    .regex(countryCodeRegex, "Please enter a valid 2-letter country code (e.g., US, CA)")
    .max(2, "Country code must be exactly 2 letters"),
  
  state: z.string()
    .regex(stateRegex, "Please enter a valid 2-letter state abbreviation (e.g., CA, NY)")
    .max(2, "State must be exactly 2 letters"),
  
  languages: z.array(z.string())
    .min(1, "Please select at least one language")
    .max(10, "You can select up to 10 languages"),
  
  gender: z.enum(["MALE", "FEMALE", "OTHER"], {
    errorMap: () => ({ message: "Please select a valid gender option" })
  }),
  
  role: z.enum(["TRAVELER", "OWNER"], {
    errorMap: () => ({ message: "Please select either Traveler or Owner" })
  })
});

// Login schema for user authentication
export const loginSchema = z.object({
  email: z.string()
    .email("Please enter a valid email address"),
  
  password: z.string()
    .min(1, "Password is required")
});

// Traveler profile schema - same as signup but without password and role
export const travelerProfileSchema = z.object({
  name: z.string()
    .min(2, "Name must be at least 2 characters long")
    .max(100, "Name must be less than 100 characters"),
  
  email: z.string()
    .email("Please enter a valid email address"),
  
  phone: z.string()
    .regex(phoneRegex, "Please enter a valid phone number (e.g., +1234567890 or 1234567890)")
    .optional(),
  
  about: z.string()
    .max(500, "About section must be less than 500 characters")
    .optional(),
  
  city: z.string()
    .min(2, "City must be at least 2 characters long")
    .max(100, "City must be less than 100 characters"),
  
  country: z.string()
    .regex(countryCodeRegex, "Please enter a valid 2-letter country code (e.g., US, CA)")
    .max(2, "Country code must be exactly 2 letters"),
  
  state: z.string()
    .regex(stateRegex, "Please enter a valid 2-letter state abbreviation (e.g., CA, NY)")
    .max(2, "State must be exactly 2 letters"),
  
  languages: z.array(z.string())
    .min(1, "Please select at least one language")
    .max(10, "You can select up to 10 languages"),
  
  gender: z.enum(["MALE", "FEMALE", "OTHER"], {
    errorMap: () => ({ message: "Please select a valid gender option" })
  })
});

// Property type enum
const propertyTypeEnum = z.enum([
  "Apartment",
  "House",
  "Cabin",
  "Villa",
  "Studio",
  "Penthouse",
  "Condo",
  "Townhouse",
  "Loft",
  "Private Room",
  "Shared Room"
]);

// Property schema for listing creation and editing
export const propertySchema = z.object({
  name: z.string()
    .min(2, "Property name must be at least 2 characters long")
    .max(100, "Property name must be less than 100 characters"),
  
  type: propertyTypeEnum,
  
  location: z.string()
    .min(2, "Location must be at least 2 characters long")
    .max(200, "Location must be less than 200 characters"),
  
  description: z.string()
    .min(10, "Description must be at least 10 characters long")
    .max(1000, "Description must be less than 1000 characters"),
  
  price: z.number()
    .positive("Price must be greater than 0")
    .max(10000, "Price seems too high, please verify"),
  
  amenities: z.array(z.string())
    .min(1, "Please select at least one amenity")
    .max(20, "You can select up to 20 amenities"),
  
  bedrooms: z.number()
    .int("Bedrooms must be a whole number")
    .min(0, "Bedrooms cannot be negative")
    .max(20, "Maximum 20 bedrooms allowed"),
  
  bathrooms: z.number()
    .int("Bathrooms must be a whole number")
    .min(0, "Bathrooms cannot be negative")
    .max(20, "Maximum 20 bathrooms allowed"),
  
  maxGuests: z.number()
    .int("Max guests must be a whole number")
    .min(1, "Property must accommodate at least 1 guest")
    .max(50, "Maximum 50 guests allowed"),
  
  photos: z.array(z.string().url("Please provide valid photo URLs"))
    .min(1, "Please upload at least one photo")
    .max(20, "Maximum 20 photos allowed"),
  
  availability: z.array(z.object({
    start: z.string().datetime("Please provide a valid start date"),
    end: z.string().datetime("Please provide a valid end date")
  })).refine(
    (availability) => availability.every(period => 
      new Date(period.start) < new Date(period.end)
    ),
    {
      message: "Start date must be before end date for all availability periods"
    }
  ).optional()
});

// Property schema for editing (very lenient for debugging)
export const propertyEditSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.string().min(1, "Type is required"),
  location: z.string().min(1, "Location is required"),
  description: z.string().min(1, "Description is required"),
  price: z.number().min(0, "Price must be positive"),
  amenities: z.array(z.string()).optional().default([]),
  bedrooms: z.number().min(0).optional().default(0),
  bathrooms: z.number().min(0).optional().default(0),
  maxGuests: z.number().min(1).optional().default(1),
  photos: z.array(z.string()).optional().default([]),
  availability: z.union([
    z.array(z.object({
      start: z.string(),
      end: z.string()
    })),
    z.object({}).passthrough()
  ]).optional().default([]).transform(val => Array.isArray(val) ? val : [])
}).passthrough(); // Allow additional fields

// Booking schema for reservation requests
export const bookingSchema = z.object({
  propertyId: z.number()
    .int("Property ID must be a valid number")
    .positive("Property ID must be valid"),
  
  startDate: z.string()
    .min(1, "Please select a check-in date"),
  
  endDate: z.string()
    .min(1, "Please select a check-out date"),
  
  guests: z.number()
    .int("Number of guests must be a whole number")
    .min(1, "At least 1 guest is required")
    .max(50, "Maximum 50 guests allowed")
}).refine(
  (data) => new Date(data.startDate) < new Date(data.endDate),
  {
    message: "Check-out date must be after check-in date",
    path: ["endDate"]
  }
);

// Type exports for TypeScript usage
export type SignupFormData = z.infer<typeof signupSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
export type TravelerProfileFormData = z.infer<typeof travelerProfileSchema>;
export type PropertyFormData = z.infer<typeof propertySchema>;
export type BookingFormData = z.infer<typeof bookingSchema>;
