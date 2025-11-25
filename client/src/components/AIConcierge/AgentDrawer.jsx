import { useState, useEffect, useRef, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useQuery, useMutation } from '@tanstack/react-query';
import { aiApi } from '../../lib/api';  // Changed from 'api' to 'aiApi'
import {
  X,
  MapPin,
  Clock,
  DollarSign,
  Users,
  Heart,
  Star,
  Calendar,
  Utensils,
  Camera,
  Sun,
  Cloud,
  Umbrella,
  CheckCircle,
  Sparkles,
  ChevronRight
} from 'lucide-react';

export default function AgentDrawer({ isOpen, onClose }) {
  const { travelerBookings } = useSelector((state) => state.booking);
  const [userQuery, setUserQuery] = useState('');
  const [bookingContext, setBookingContext] = useState({
    dates: '2024-01-15 to 2024-01-17',
    location: 'San Francisco, CA',
    party_type: 'family'
  });

  // Update booking context when bookings change
  useEffect(() => {
    if (travelerBookings && travelerBookings.length > 0) {
      // Get the most recent booking (assuming last item is newest, or sort by date)
      const latestBooking = [...travelerBookings].sort((a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
      )[0];

      if (latestBooking && latestBooking.property) {
        setBookingContext({
          dates: `${latestBooking.start_date} to ${latestBooking.end_date}`,
          location: latestBooking.property.location || latestBooking.property.city || 'San Francisco, CA',
          party_type: 'family' // Could be derived from guests count
        });
      }
    }
  }, [travelerBookings]);

  const [preferences, setPreferences] = useState({
    budget: 'medium',
    interests: ['food', 'culture', 'outdoor'],
    mobility_needs: [],
    dietary_filters: ['vegetarian'],
    age_group: 'family',
    group_size: 4
  });

  // State for AI concierge data
  const [conciergeData, setConciergeData] = useState(null);
  const [planData, setPlanData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  // Short-term chat memory stored in UI only
  const [messages, setMessages] = useState([]); // [{ role: 'user'|'assistant', content: string }]

  // Chat mutation
  const chatMutation = useMutation({
    mutationFn: async (messageOrObject) => {
      setIsLoading(true);
      setError(null);
      try {
        let message, context;

        if (typeof messageOrObject === 'string') {
          message = messageOrObject;
          context = { bookingContext, preferences };
        } else {
          message = messageOrObject.message;
          context = messageOrObject.context || { bookingContext, preferences };
        }

        const response = await aiApi.post('/agent/concierge/chat', {
          message: message,
          context: context,
          chat_history: messages.slice(-6)
        });
        return response.data;
      } catch (err) {
        console.error('API Error:', err);
        setError(err);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    onSuccess: (data) => {
      if (data?.message) {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.message }]);
      }
      setConciergeData(data);

      // Extract location from response message for future context
      if (data.message && data.message.includes('in ')) {
        const locationMatch = data.message.match(/in ([^.]*)/);
        if (locationMatch) {
          setCurrentLocation(locationMatch[1].trim());
        }
      }
    },
    onError: (error) => {
      setError(error);
    }
  });

  // Advanced recommendations (itinerary + restaurants + events + packing)
  const advancedMutation = useMutation({
    mutationFn: async (payload) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await aiApi.post('/agent/concierge/advanced', payload);
        return response.data;
      } catch (err) {
        setError(err);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    onSuccess: (data) => {
      setPlanData(data);
    },
    onError: (error) => setError(error)
  });

  // Reset when drawer closes
  useEffect(() => {
    if (!isOpen) {
      setConciergeData(null);
      setPlanData(null);
      setError(null);
      setMessages([]);
    }
  }, [isOpen]);

  const handleSendMessage = async () => {
    if (!userQuery.trim()) {
      return;
    }

    try {
      const msg = userQuery.trim();
      const lower = msg.toLowerCase();

      const wantsStructured = [
        'itinerary', 'plan', 'schedule', 'day by day', 'restaurants', 'restaurant', 'food',
        'activities', 'attractions', 'events', 'packing', 'checklist', 'weather'
      ].some(k => lower.includes(k));

      if (wantsStructured) {
        await advancedMutation.mutateAsync({
          booking_context: bookingContext,
          preferences: preferences,
          include_weather: true,
          include_events: true
        });
      }

      // Push user message into memory before sending
      setMessages((prev) => [...prev, { role: 'user', content: msg }]);

      await chatMutation.mutateAsync({
        message: msg,
        context: {
          bookingContext,
          preferences,
          location: currentLocation || bookingContext.location
        }
      });
      setUserQuery('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="absolute right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl transform transition-transform duration-300">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-red-500 to-red-600">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">AI Concierge</h2>
                <p className="text-red-100 text-sm">Your personal travel assistant</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-red-200 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto mb-4"></div>
                  <p className="text-gray-600">Thinking...</p>
                </div>
              </div>
            ) : error ? (
              <div className="p-6 text-center">
                <div className="text-red-500 mb-4">
                  <X className="w-12 h-12 mx-auto" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Unable to connect</h3>
                <p className="text-gray-600 mb-2">Please try again later</p>
                <p className="text-xs text-gray-500">Error: {error?.response?.status || error?.message}</p>
                {error?.response?.data && (
                  <pre className="text-xs text-left bg-gray-100 p-2 rounded mt-2 overflow-auto">
                    {JSON.stringify(error.response.data, null, 2)}
                  </pre>
                )}
              </div>
            ) : (
              <div className="p-6 space-y-6">
                {/* Chat transcript */}
                {messages?.length ? (
                  <div className="space-y-2">
                    {messages.map((m, i) => (
                      <div key={i} className={m.role === 'user' ? 'text-right' : 'text-left'}>
                        <div className={`inline-block px-3 py-2 rounded-lg text-sm ${m.role === 'user' ? 'bg-red-50 text-gray-900' : 'bg-gray-100 text-gray-800'}`}>
                          {m.content}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                {/* Assistant formatted response (itinerary-style) */}
                {conciergeData ? (
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4">
                    <h3 className="font-semibold text-gray-900 mb-2">Your Personalized Itinerary</h3>
                    <div className="text-gray-700 text-sm whitespace-pre-line">
                      {conciergeData.message}
                    </div>
                    {conciergeData.suggestions && (
                      <div className="mt-3 pt-3 border-t border-blue-200">
                        <p className="text-xs font-medium text-gray-600 mb-2">Suggestions:</p>
                        <ul className="text-xs text-gray-600 list-disc list-inside space-y-1">
                          {conciergeData.suggestions.map((suggestion, index) => (
                            <li key={index}>{suggestion}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : null}

                {/* Structured Sections: Restaurants, Activities, Events */}
                {planData && (
                  <div className="space-y-6">
                    {/* Restaurants */}
                    <section>
                      <div className="flex items-center gap-2 mb-2">
                        <Utensils className="w-4 h-4 text-red-500" />
                        <h4 className="text-sm font-semibold text-gray-900">Restaurant recommendations</h4>
                      </div>
                      <div className="space-y-2">
                        {(planData.restaurant_recommendations || []).slice(0, 5).map((r, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                            <div>
                              <p className="text-sm font-medium text-gray-900">{r.name}</p>
                              <p className="text-xs text-gray-600">{r.cuisine_type} • {r.price_range} • {r.rating?.toFixed?.(1) || r.rating}/5</p>
                              <p className="text-xs text-gray-500">{r.address}</p>
                            </div>
                            {r.booking_url && (
                              <a href={r.booking_url} target="_blank" rel="noreferrer" className="text-xs text-red-600 hover:underline">Book</a>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Activities */}
                    <section>
                      <div className="flex items-center gap-2 mb-2">
                        <Camera className="w-4 h-4 text-red-500" />
                        <h4 className="text-sm font-semibold text-gray-900">Top activities & attractions</h4>
                      </div>
                      <div className="space-y-2">
                        {(planData.activity_cards || []).slice(0, 6).map((a, idx) => (
                          <ActivityCard key={idx} activity={a} />
                        ))}
                      </div>
                    </section>

                    {/* Events */}
                    {planData.local_events?.length ? (
                      <section>
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="w-4 h-4 text-red-500" />
                          <h4 className="text-sm font-semibold text-gray-900">Local events</h4>
                        </div>
                        <div className="space-y-2">
                          {planData.local_events.slice(0, 4).map((e, idx) => (
                            <div key={idx} className="p-2 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium text-gray-900">{e.name}</p>
                              <p className="text-xs text-gray-600">{e.date} • {e.time} • {e.location}</p>
                              {e.description && <p className="text-xs text-gray-500 mt-1">{e.description}</p>}
                            </div>
                          ))}
                        </div>
                      </section>
                    ) : null}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Chat Input */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex space-x-2">
              <input
                type="text"
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything about your trip..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
              <button
                onClick={handleSendMessage}
                disabled={!userQuery.trim() || chatMutation.isPending}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center min-w-[48px] h-10"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Activity Card Component
function ActivityCard({ activity }) {
  return (
    <div className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
      <div className="flex-1">
        <h5 className="font-medium text-gray-900 text-sm">{activity.title}</h5>
        <p className="text-xs text-gray-600">{activity.address}</p>
        <div className="flex items-center space-x-2 mt-1">
          <span className="text-xs text-gray-500">{activity.duration}</span>
          <span className="text-xs text-gray-500">•</span>
          <span className="text-xs text-gray-500">{activity.price_tier}</span>
          {activity.wheelchair_accessible && (
            <span className="text-xs bg-green-100 text-green-700 px-1 rounded">♿</span>
          )}
          {activity.child_friendly && (
            <span className="text-xs bg-blue-100 text-blue-700 px-1 rounded">👶</span>
          )}
        </div>
      </div>
      <button className="text-red-500 hover:text-red-600">
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}