import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useState } from "react";
import { toast } from "sonner";

export default function OwnerDashboard(){
  const [bookings, setBookings] = useState([
    {
      id: 201,
      status: "PENDING",
      propertyId: 1,
      propertyName: "Sunny Cottage",
      traveler: {
        name: "Ava Johnson",
        avatar: "https://picsum.photos/seed/traveler1/100/100"
      },
      startDate: "2025-11-15",
      endDate: "2025-11-18",
      guests: 2,
      totalPrice: 540,
      createdAt: "2025-10-20"
    },
    {
      id: 202,
      status: "ACCEPTED",
      propertyId: 2,
      propertyName: "Downtown Loft",
      traveler: {
        name: "Michael Chen",
        avatar: "https://picsum.photos/seed/traveler2/100/100"
      },
      startDate: "2025-11-10",
      endDate: "2025-11-12",
      guests: 1,
      totalPrice: 480,
      createdAt: "2025-10-18"
    },
    {
      id: 203,
      status: "PENDING",
      propertyId: 1,
      propertyName: "Sunny Cottage",
      traveler: {
        name: "Sarah Williams",
        avatar: "https://picsum.photos/seed/traveler3/100/100"
      },
      startDate: "2025-11-25",
      endDate: "2025-11-28",
      guests: 4,
      totalPrice: 540,
      createdAt: "2025-10-22"
    }
  ]);

  const handleBookingAction = (bookingId, action) => {
    setBookings(prev => prev.map(booking => 
      booking.id === bookingId 
        ? { ...booking, status: action }
        : booking
    ));
    
    toast.success(`Booking ${action.toLowerCase()} successfully`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING": return "bg-yellow-100 text-yellow-800";
      case "ACCEPTED": return "bg-green-100 text-green-800";
      case "CANCELLED": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">Owner Dashboard</h1>
          <p className="text-gray-600">Manage your property bookings and requests</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Stats Cards */}
          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                  <p className="text-2xl font-semibold text-gray-900">{bookings.length}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Requests</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {bookings.filter(b => b.status === "PENDING").length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">This Month Revenue</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    ${bookings.filter(b => b.status === "ACCEPTED").reduce((sum, b) => sum + b.totalPrice, 0)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Requests */}
          <div className="lg:col-span-3">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Booking Requests</h2>
            
            {/* Desktop Table View */}
            <div className="hidden md:block">
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Guest</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Guests</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {bookings.map((booking) => (
                        <tr key={booking.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <img
                                className="w-10 h-10 rounded-full object-cover"
                                src={booking.traveler.avatar}
                                alt={booking.traveler.name}
                              />
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">{booking.traveler.name}</div>
                                <div className="text-sm text-gray-500">#{booking.id}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{booking.propertyName}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {formatDate(booking.startDate)} - {formatDate(booking.endDate)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {booking.guests}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            ${booking.totalPrice}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {booking.status === "PENDING" && (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleBookingAction(booking.id, "ACCEPTED")}
                                  className="text-green-600 hover:text-green-900 font-medium"
                                >
                                  Accept
                                </button>
                                <button
                                  onClick={() => handleBookingAction(booking.id, "CANCELLED")}
                                  className="text-red-600 hover:text-red-900 font-medium"
                                >
                                  Decline
                                </button>
                              </div>
                            )}
                            {booking.status === "ACCEPTED" && (
                              <span className="text-green-600 font-medium">Confirmed</span>
                            )}
                            {booking.status === "CANCELLED" && (
                              <span className="text-red-600 font-medium">Cancelled</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
              {bookings.map((booking) => (
                <div key={booking.id} className="card p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <img
                        className="w-12 h-12 rounded-full object-cover"
                        src={booking.traveler.avatar}
                        alt={booking.traveler.name}
                      />
                      <div className="ml-3">
                        <div className="font-medium text-gray-900">{booking.traveler.name}</div>
                        <div className="text-sm text-gray-500">#{booking.id}</div>
                      </div>
                    </div>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Property:</span>
                      <span className="text-sm font-medium">{booking.propertyName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Dates:</span>
                      <span className="text-sm font-medium">
                        {formatDate(booking.startDate)} - {formatDate(booking.endDate)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Guests:</span>
                      <span className="text-sm font-medium">{booking.guests}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Total:</span>
                      <span className="text-sm font-medium">${booking.totalPrice}</span>
                    </div>
                  </div>

                  {booking.status === "PENDING" && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleBookingAction(booking.id, "ACCEPTED")}
                        className="flex-1 bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleBookingAction(booking.id, "CANCELLED")}
                        className="flex-1 border border-red-500 text-red-500 hover:bg-red-50 font-medium py-2 px-4 rounded-lg transition-colors"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
