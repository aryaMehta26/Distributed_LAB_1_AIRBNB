import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../lib/api';

// Initial state
const initialState = {
  favorites: [],
  favoritesLoading: false,
  favoritesError: null,
  
  // Toggle favorite
  toggleFavoriteLoading: false,
  toggleFavoriteError: null,
};

// Async thunk for fetching favorites
export const fetchFavorites = createAsyncThunk(
  'favorites/fetchFavorites',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/api/favorites/?user_id=${userId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || error.response?.data?.message || 'Failed to fetch favorites'
      );
    }
  }
);

// Async thunk for adding a favorite
export const addFavorite = createAsyncThunk(
  'favorites/addFavorite',
  async ({ propertyId, userId }, { rejectWithValue }) => {
    try {
      await api.post(`/api/favorites/${propertyId}?user_id=${userId}`);
      return { propertyId, userId };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || error.response?.data?.message || 'Failed to add favorite'
      );
    }
  }
);

// Async thunk for removing a favorite
export const removeFavorite = createAsyncThunk(
  'favorites/removeFavorite',
  async ({ propertyId, userId }, { rejectWithValue }) => {
    try {
      await api.delete(`/api/favorites/${propertyId}?user_id=${userId}`);
      return { propertyId, userId };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || error.response?.data?.message || 'Failed to remove favorite'
      );
    }
  }
);

// Async thunk for toggling favorite (add or remove)
export const toggleFavorite = createAsyncThunk(
  'favorites/toggleFavorite',
  async ({ propertyId, userId, isFavorite }, { rejectWithValue, dispatch }) => {
    try {
      if (isFavorite) {
        await dispatch(removeFavorite({ propertyId, userId })).unwrap();
      } else {
        await dispatch(addFavorite({ propertyId, userId })).unwrap();
      }
      // Refetch favorites to get updated list
      await dispatch(fetchFavorites(userId));
      return { propertyId, isFavorite: !isFavorite };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || error.response?.data?.message || 'Failed to toggle favorite'
      );
    }
  }
);

// Favorites slice
const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    clearFavorites: (state) => {
      state.favorites = [];
      state.favoritesError = null;
    },
    clearErrors: (state) => {
      state.favoritesError = null;
      state.toggleFavoriteError = null;
    },
    clearAll: (state) => {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    // Fetch favorites
    builder
      .addCase(fetchFavorites.pending, (state) => {
        state.favoritesLoading = true;
        state.favoritesError = null;
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.favoritesLoading = false;
        state.favorites = Array.isArray(action.payload) ? action.payload : [];
        state.favoritesError = null;
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        state.favoritesLoading = false;
        state.favoritesError = action.payload;
        state.favorites = [];
      });

    // Add favorite
    builder
      .addCase(addFavorite.pending, (state) => {
        state.toggleFavoriteLoading = true;
        state.toggleFavoriteError = null;
      })
      .addCase(addFavorite.fulfilled, (state, action) => {
        state.toggleFavoriteLoading = false;
        state.toggleFavoriteError = null;
        // Don't add to favorites array here, wait for fetchFavorites to update
      })
      .addCase(addFavorite.rejected, (state, action) => {
        state.toggleFavoriteLoading = false;
        state.toggleFavoriteError = action.payload;
      });

    // Remove favorite
    builder
      .addCase(removeFavorite.pending, (state) => {
        state.toggleFavoriteLoading = true;
        state.toggleFavoriteError = null;
      })
      .addCase(removeFavorite.fulfilled, (state, action) => {
        state.toggleFavoriteLoading = false;
        state.toggleFavoriteError = null;
        // Remove from favorites array
        state.favorites = state.favorites.filter(
          fav => String(fav.property_id) !== String(action.payload.propertyId)
        );
      })
      .addCase(removeFavorite.rejected, (state, action) => {
        state.toggleFavoriteLoading = false;
        state.toggleFavoriteError = action.payload;
      });

    // Toggle favorite
    builder
      .addCase(toggleFavorite.pending, (state) => {
        state.toggleFavoriteLoading = true;
        state.toggleFavoriteError = null;
      })
      .addCase(toggleFavorite.fulfilled, (state) => {
        state.toggleFavoriteLoading = false;
        state.toggleFavoriteError = null;
      })
      .addCase(toggleFavorite.rejected, (state, action) => {
        state.toggleFavoriteLoading = false;
        state.toggleFavoriteError = action.payload;
      });
  },
});

export const { clearFavorites, clearErrors, clearAll } = favoritesSlice.actions;
export default favoritesSlice.reducer;

