import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import { setupApiInterceptors } from '../lib/api';

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
  devTools: process.env.NODE_ENV !== 'production',
});

// Setup API interceptors after store is created (breaks circular dependency)
setupApiInterceptors(store);

