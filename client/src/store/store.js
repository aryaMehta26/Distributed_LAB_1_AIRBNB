import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import propertyReducer from './slices/propertySlice';
import bookingReducer from './slices/bookingSlice';
import favoritesReducer from './slices/favoritesSlice';
import { setupApiInterceptors } from '../lib/api';

const isDev = import.meta.env?.MODE !== 'production';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    property: propertyReducer,
    booking: bookingReducer,
    favorites: favoritesReducer,
  },
  devTools: true,
});

// Setup API interceptors after store is created (breaks circular dependency)
setupApiInterceptors(store);

if (isDev && typeof window !== 'undefined') {
  window.__REDUX_STORE__ = store;
}

