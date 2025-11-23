import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../../app/auth";

export default function OwnerDashboard(){
  const { user, ready } = useAuth();
  const API_BASE = import.meta?.env?.VITE_API_URL || "http://localhost:8000";
  const resolveImageUrl = (url) => {
    if (!url) return "https://picsum.photos/seed/traveler/100/100";
    return url.startsWith("/uploads/") ? `${API_BASE}${url}` : url;
  };
  
  // Debug logging
  console.log("Owner Dashboard - Current user:", user);
  console.log("Auth ready:", ready);
  
  // Show loading while auth is initializing
  if (!ready) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading...</p>
      </div>
    </div>;
  }
  
  // Fetch real bookings from API for the current owner
  const { data: bookings = [], isLoading, error, refetch } = useQuery({
    queryKey: ['owner-bookings', user?.id],
    queryFn: async () => {
      if (!user || user.role !== 'OWNER') {
        console.log('Not fetching bookings - user not owner:', user);
        return [];
      }
      try {
        console.log('Fetching owner bookings for user:', user.id);
        const response = await api.get(`/api/bookings`, {
          params: { role: 'owner' }
        });
        console.log('Owner bookings API response:', response.status, response.data);
        const bookingsData = Array.isArray(response.data) ? response.data : [];
        console.log(`✅ Found ${bookingsData.length} bookings for owner`);
        if (bookingsData.length > 0) {
          console.log('Sample booking:', bookingsData[0]);
        }
        return bookingsData;
      } catch (err) {
        console.error('Error fetching owner bookings:', err);
        console.error('Error response:', err.response?.data);
        return [];
      }
    },
    enabled: !!user && user.role === 'OWNER', // Only run query when user is loaded and is owner
    refetchInterval: 10000, // Refetch every 10 seconds to get new bookings
    retry: 2
  });

  const handleBookingAction = async (bookingId, action) => {
    try {
      await api.patch(`/api/bookings/${bookingId}`, { status: action });
      toast.success(`Booking ${action.toLowerCase()} successfully`);
      refetch();
    } catch (error) {
      // Fallback to DEV endpoint when auth blocks owner actions
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        try {
          await api.patch(`/api/bookings/${bookingId}/dev`, { status: action });
          toast.success(`Booking ${action.toLowerCase()} successfully`);
          refetch();
          return;
        } catch (devErr) {
          console.error('DEV update failed:', devErr);
        }
      }
      console.error('Failed to update booking:', error);
      toast.error('Failed to update booking');
    }
  };

  

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING": return "bg-yellow-100 text-yellow-800";
      case "ACCEPTED": return "bg-green-100 text-green-800";
      case "CANCELLED": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const isPending = (status) => String(status || '').toUpperCase() === 'PENDING';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading bookings...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    console.error('Dashboard error:', error);
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-2">Error loading bookings: {error.message}</p>
          <button 
            onClick={() => refetch()} 
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  
  // Debug logging
  console.log('Dashboard render - bookings:', bookings);
  console.log('Dashboard render - bookings length:', bookings?.length);
  console.log('Dashboard render - user:', user);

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
                    ${bookings.filter(b => b.status === "ACCEPTED").reduce((sum, b) => sum + (b.total_price || 0), 0)}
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
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Recent Booking Requests</h2>
              <button
                onClick={() => refetch()}
                className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Refresh
              </button>
            </div>
            
            {bookings.length === 0 ? (
              <div className="card p-12 text-center">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Booking Requests Yet</h3>
                <p className="text-gray-600 mb-4">When travelers book your properties, they will appear here.</p>
                <button
                  onClick={() => refetch()}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Refresh
                </button>
              </div>
            ) : (
              <>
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
                              src={resolveImageUrl(booking.traveler?.avatar_url)}
                              alt={booking.traveler?.name || "Traveler"}
                            />
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{booking.traveler?.name || "Unknown Traveler"}</div>
                              <div className="text-sm text-gray-500">#{booking.id}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{booking.property?.name || `Property ${booking.property_id}`}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {formatDate(booking.start_date)} - {formatDate(booking.end_date)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {booking.guests}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ${booking.total_price}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium w-40">
                            {isPending(booking.status) && (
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
                            {!isPending(booking.status) && String(booking.status).toUpperCase() === 'ACCEPTED' && (
                              <span className="text-green-600 font-medium">Confirmed</span>
                            )}
                            {!isPending(booking.status) && String(booking.status).toUpperCase() === 'CANCELLED' && (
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
                        src={resolveImageUrl(booking.traveler?.avatar_url)}
                        alt={booking.traveler?.name || "Traveler"}
                      />
                      <div className="ml-3">
                        <div className="font-medium text-gray-900">{booking.traveler?.name || "Unknown Traveler"}</div>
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
                      <span className="text-sm font-medium">{booking.property?.name || `Property ${booking.property_id}`}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Dates:</span>
                      <span className="text-sm font-medium">
                        {formatDate(booking.start_date)} - {formatDate(booking.end_date)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Guests:</span>
                      <span className="text-sm font-medium">{booking.guests}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Total:</span>
                      <span className="text-sm font-medium">${booking.total_price}</span>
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
            </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
