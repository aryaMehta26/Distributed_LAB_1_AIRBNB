import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../lib/api';

// Initial state
const initialState = {
  // Search results
  searchResults: [],
  searchParams: {},
  searchLoading: false,
  searchError: null,
  
  // Property detail
  currentProperty: null,
  propertyLoading: false,
  propertyError: null,
  
  // Owner properties
  ownerProperties: [],
  ownerPropertiesLoading: false,
  ownerPropertiesError: null,
};

// Async thunk for searching properties
export const searchProperties = createAsyncThunk(
  'property/searchProperties',
  async (params = {}, { rejectWithValue }) => {
    try {
      // Filter out undefined values from params
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([_, value]) => value !== undefined && value !== '')
      );
      const response = await api.get('/api/properties/search', { params: cleanParams });
      return { data: response.data, params: cleanParams };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || error.response?.data?.message || 'Failed to search properties'
      );
    }
  }
);

// Async thunk for getting a single property
export const getProperty = createAsyncThunk(
  'property/getProperty',
  async (propertyId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/api/properties/${propertyId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || error.response?.data?.message || 'Failed to fetch property'
      );
    }
  }
);

// Async thunk for getting owner's properties
export const getOwnerProperties = createAsyncThunk(
  'property/getOwnerProperties',
  async (ownerId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/api/properties?owner_id=${ownerId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || error.response?.data?.message || 'Failed to fetch owner properties'
      );
    }
  }
);

// Property slice
const propertySlice = createSlice({
  name: 'property',
  initialState,
  reducers: {
    clearSearchResults: (state) => {
      state.searchResults = [];
      state.searchParams = {};
      state.searchError = null;
    },
    clearCurrentProperty: (state) => {
      state.currentProperty = null;
      state.propertyError = null;
    },
    clearOwnerProperties: (state) => {
      state.ownerProperties = [];
      state.ownerPropertiesError = null;
    },
    clearAll: (state) => {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    // Search properties
    builder
      .addCase(searchProperties.pending, (state) => {
        state.searchLoading = true;
        state.searchError = null;
      })
      .addCase(searchProperties.fulfilled, (state, action) => {
        state.searchLoading = false;
        state.searchResults = action.payload.data?.items || action.payload.data || [];
        state.searchParams = action.payload.params;
        state.searchError = null;
      })
      .addCase(searchProperties.rejected, (state, action) => {
        state.searchLoading = false;
        state.searchError = action.payload;
        state.searchResults = [];
      });

    // Get property
    builder
      .addCase(getProperty.pending, (state) => {
        state.propertyLoading = true;
        state.propertyError = null;
      })
      .addCase(getProperty.fulfilled, (state, action) => {
        state.propertyLoading = false;
        state.currentProperty = action.payload;
        state.propertyError = null;
      })
      .addCase(getProperty.rejected, (state, action) => {
        state.propertyLoading = false;
        state.propertyError = action.payload;
        state.currentProperty = null;
      });

    // Get owner properties
    builder
      .addCase(getOwnerProperties.pending, (state) => {
        state.ownerPropertiesLoading = true;
        state.ownerPropertiesError = null;
      })
      .addCase(getOwnerProperties.fulfilled, (state, action) => {
        state.ownerPropertiesLoading = false;
        state.ownerProperties = Array.isArray(action.payload) ? action.payload : [];
        state.ownerPropertiesError = null;
      })
      .addCase(getOwnerProperties.rejected, (state, action) => {
        state.ownerPropertiesLoading = false;
        state.ownerPropertiesError = action.payload;
        state.ownerProperties = [];
      });
  },
});

export const { clearSearchResults, clearCurrentProperty, clearOwnerProperties, clearAll } = propertySlice.actions;
export default propertySlice.reducer;

