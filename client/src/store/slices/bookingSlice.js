import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../lib/api';

// Initial state
const initialState = {
  // Traveler bookings
  travelerBookings: [],
  travelerBookingsLoading: false,
  travelerBookingsError: null,

  // Owner bookings
  ownerBookings: [],
  ownerBookingsLoading: false,
  ownerBookingsError: null,

  // Create booking
  createBookingLoading: false,
  createBookingError: null,

  // Update booking status
  updateBookingLoading: false,
  updateBookingError: null,
};

// Async thunk for fetching traveler bookings
export const fetchTravelerBookings = createAsyncThunk(
  'booking/fetchTravelerBookings',
  async (travelerId, { rejectWithValue }) => {
    try {
      const response = await api.get('/api/bookings', {
        params: { role: 'traveler', traveler_id: travelerId }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || error.response?.data?.message || 'Failed to fetch bookings'
      );
    }
  }
);

// Async thunk for fetching owner bookings
export const fetchOwnerBookings = createAsyncThunk(
  'booking/fetchOwnerBookings',
  async (ownerId, { rejectWithValue }) => {
    try {
      const response = await api.get('/api/bookings', {
        params: { role: 'owner', owner_id: ownerId }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || error.response?.data?.message || 'Failed to fetch bookings'
      );
    }
  }
);

// Async thunk for creating a booking
export const createBooking = createAsyncThunk(
  'booking/createBooking',
  async (bookingData, { rejectWithValue }) => {
    try {
      const { property_id, start_date, end_date, guests, traveler_id } = bookingData;
      const response = await api.post('/api/bookings', {
        property_id: property_id, // Keep as string for MongoDB ObjectId
        start_date,
        end_date,
        guests: Number(guests)
      }, {
        params: { role: 'traveler', traveler_id }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || error.response?.data?.message || 'Failed to create booking'
      );
    }
  }
);

// Async thunk for updating booking status
export const updateBookingStatus = createAsyncThunk(
  'booking/updateBookingStatus',
  async ({ bookingId, status }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/api/bookings/${bookingId}`, { status });
      return { bookingId, status, data: response.data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || error.response?.data?.message || 'Failed to update booking'
      );
    }
  }
);

// Booking slice
const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    clearTravelerBookings: (state) => {
      state.travelerBookings = [];
      state.travelerBookingsError = null;
    },
    clearOwnerBookings: (state) => {
      state.ownerBookings = [];
      state.ownerBookingsError = null;
    },
    clearCreateBookingError: (state) => {
      state.createBookingError = null;
    },
    clearUpdateBookingError: (state) => {
      state.updateBookingError = null;
    },
    clearAll: (state) => {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    // Fetch traveler bookings
    builder
      .addCase(fetchTravelerBookings.pending, (state) => {
        state.travelerBookingsLoading = true;
        state.travelerBookingsError = null;
      })
      .addCase(fetchTravelerBookings.fulfilled, (state, action) => { // Merge fetched bookings with existing ones, preserving any already in state
        state.travelerBookingsLoading = false;
        const incoming = Array.isArray(action.payload) ? action.payload : [];
        const existing = Array.isArray(state.travelerBookings) ? state.travelerBookings : [];
        const merged = [...existing];
        const existingIds = new Set(existing.map((b) => b.id));
        incoming.forEach((b) => {
          if (!existingIds.has(b.id)) {
            merged.push(b);
            existingIds.add(b.id);
          }
        });
        state.travelerBookings = merged;
        state.travelerBookingsError = null;
        console.log('fetchTravelerBookings merged state:', state.travelerBookings);
      })
      .addCase(fetchTravelerBookings.rejected, (state, action) => {
        state.travelerBookingsLoading = false;
        state.travelerBookingsError = action.payload;
        state.travelerBookings = [];
      });

    // Fetch owner bookings
    builder
      .addCase(fetchOwnerBookings.pending, (state) => {
        state.ownerBookingsLoading = true;
        state.ownerBookingsError = null;
      })
      .addCase(fetchOwnerBookings.fulfilled, (state, action) => {
        state.ownerBookingsLoading = false;
        state.ownerBookings = Array.isArray(action.payload) ? action.payload : [];
        state.ownerBookingsError = null;
      })
      .addCase(fetchOwnerBookings.rejected, (state, action) => {
        state.ownerBookingsLoading = false;
        state.ownerBookingsError = action.payload;
        state.ownerBookings = [];
      });

    // Create booking
    builder
      .addCase(createBooking.pending, (state) => {
        state.createBookingLoading = true;
        state.createBookingError = null;
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.createBookingLoading = false;
        console.log('Redux reducer received new booking:', action.payload);
        state.createBookingError = null;
        // Add the new booking to traveler bookings immutably
        state.travelerBookings = Array.isArray(state.travelerBookings)
          ? [...state.travelerBookings, action.payload]
          : [action.payload];
        console.log('Updated travelerBookings state:', state.travelerBookings);
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.createBookingLoading = false;
        state.createBookingError = action.payload;
      });

    // Update booking status
    builder
      .addCase(updateBookingStatus.pending, (state) => {
        state.updateBookingLoading = true;
        state.updateBookingError = null;
      })
      .addCase(updateBookingStatus.fulfilled, (state, action) => {
        state.updateBookingLoading = false;
        state.updateBookingError = null;

        // Update the booking in traveler bookings
        const travelerIndex = state.travelerBookings.findIndex(
          b => b.id === action.payload.bookingId || String(b.id) === String(action.payload.bookingId)
        );
        if (travelerIndex !== -1) {
          state.travelerBookings[travelerIndex] = {
            ...state.travelerBookings[travelerIndex],
            status: action.payload.status,
            ...action.payload.data
          };
        }

        // Update the booking in owner bookings
        const ownerIndex = state.ownerBookings.findIndex(
          b => b.id === action.payload.bookingId || String(b.id) === String(action.payload.bookingId)
        );
        if (ownerIndex !== -1) {
          state.ownerBookings[ownerIndex] = {
            ...state.ownerBookings[ownerIndex],
            status: action.payload.status,
            ...action.payload.data
          };
        }
      })
      .addCase(updateBookingStatus.rejected, (state, action) => {
        state.updateBookingLoading = false;
        state.updateBookingError = action.payload;
      });
  },
});

export const {
  clearTravelerBookings,
  clearOwnerBookings,
  clearCreateBookingError,
  clearUpdateBookingError,
  clearAll
} = bookingSlice.actions;
export default bookingSlice.reducer;

