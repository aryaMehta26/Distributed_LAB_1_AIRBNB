import { useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { toast } from "sonner";
import { useState } from "react";

export default function PropertyDetail(){
  const { id } = useParams();
  const [startDate, setStartDate] = useState("2025-11-02");
  const [endDate, setEndDate] = useState("2025-11-05");
  const [guests, setGuests] = useState(2);
  
  // Mock data for now
  const data = {
    name: "Sunny Cottage",
    location: "San Jose, CA",
    type: "Entire home",
    amenities: ["WiFi", "Kitchen", "Washer", "Heating", "Parking", "Garden"],
    price: 180,
    bedrooms: 2,
    bathrooms: 1,
    images: [
      "https://picsum.photos/seed/a/1200/600",
      "https://picsum.photos/seed/b/1200/600",
      "https://picsum.photos/seed/c/1200/600",
      "https://picsum.photos/seed/d/1200/600"
    ],
    rating: 4.8,
    reviews: 127,
    description: "A charming cottage in the heart of San Jose with modern amenities and a beautiful garden. Perfect for families or couples looking for a peaceful retreat.",
    host: {
      name: "Sarah Johnson",
      avatar: "https://picsum.photos/seed/host/100/100",
      joined: "2020"
    }
  };

  const handleBook = () => {
    toast.success("Booking created (Pending)");
  };

  const calculateTotal = () => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return nights * data.price;
  };

  if (!data) return null;
  
  return (
    <div className="min-h-screen bg-white">
      {/* Image Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-96 overflow-hidden">
        <div className="md:col-span-1">
          <img 
            src={data.images[0]} 
            alt={data.name} 
            className="w-full h-full object-cover" 
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          {data.images.slice(1, 3).map((image, index) => (
            <img 
              key={index}
              src={image} 
              alt={`${data.name} ${index + 2}`} 
              className="w-full h-full object-cover" 
            />
          ))}
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Header */}
            <div className="mb-6">
              <h1 className="text-3xl font-semibold text-gray-900 mb-2">{data.name}</h1>
              <div className="flex items-center gap-4 text-gray-600 mb-4">
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4 text-gray-900" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span className="font-medium">{data.rating}</span>
                  <span>({data.reviews} reviews)</span>
                </div>
                <span>•</span>
                <span>{data.location}</span>
              </div>
            </div>

            {/* Host Info */}
            <div className="border-t border-b py-6 mb-6">
              <div className="flex items-center gap-4">
                <img 
                  src={data.host.avatar} 
                  alt={data.host.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <h3 className="font-semibold">Hosted by {data.host.name}</h3>
                  <p className="text-sm text-gray-600">Joined in {data.host.joined}</p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="mb-6">
              <p className="text-gray-700 leading-relaxed">{data.description}</p>
            </div>

            {/* Amenities */}
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-4">What this place offers</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.amenities.map((amenity, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-gray-100 rounded flex items-center justify-center">
                      <svg className="w-4 h-4 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-gray-700">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Booking Panel */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-2xl font-semibold">${data.price}</span>
                    <span className="text-gray-600"> night</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <svg className="w-4 h-4 text-gray-900" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="font-medium">{data.rating}</span>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Check in</label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Check out</label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Guests</label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                    >
                      {[1,2,3,4,5,6].map(num => (
                        <option key={num} value={num}>{num} guest{num !== 1 ? 's' : ''}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleBook}
                  className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-3 rounded-lg transition-colors"
                >
                  Reserve
                </button>

                <p className="text-center text-sm text-gray-600 mt-2">
                  You won't be charged yet
                </p>

                <div className="mt-4 pt-4 border-t">
                  <div className="flex justify-between text-sm mb-2">
                    <span>${data.price} × {Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24))} nights</span>
                    <span>${calculateTotal()}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Cleaning fee</span>
                    <span>$50</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Service fee</span>
                    <span>${Math.round(calculateTotal() * 0.1)}</span>
                  </div>
                  <div className="flex justify-between font-semibold pt-2 border-t">
                    <span>Total</span>
                    <span>${calculateTotal() + 50 + Math.round(calculateTotal() * 0.1)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
