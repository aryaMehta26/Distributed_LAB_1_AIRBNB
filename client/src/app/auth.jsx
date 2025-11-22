import React, { createContext, useContext, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { loginUser, signupUser, logoutUser, checkAuth, setUser } from "../store/slices/authSlice";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, role, loading, error, ready } = useAppSelector((state) => state.auth);

  // Check authentication status on app load
  useEffect(() => {
    if (!ready) {
      dispatch(checkAuth());
    }
  }, [dispatch, ready]);

  async function login(values) {
    try {
      const result = await dispatch(loginUser(values)).unwrap();
      return result.user;
    } catch (error) {
      // Error is already handled in Redux state
      throw error;
    }
  }
  
  async function signup(values) {
    try {
      const result = await dispatch(signupUser(values)).unwrap();
      return result;
    } catch (error) {
      // Error is already handled in Redux state
      throw error;
    }
  }
  
  async function logout() {
    await dispatch(logoutUser());
  }

  // Keep the same interface for backward compatibility
  const value = {
    user,
    setUser: (newUser) => {
      // Update Redux store and localStorage
      if (newUser) {
        dispatch(setUser(newUser));
        localStorage.setItem('user', JSON.stringify(newUser));
      }
    },
    login,
    signup,
    logout,
    ready,
    isAuthenticated,
    role,
    loading,
    error,
  };

  return (
    <AuthCtx.Provider value={value}>
      {children}
    </AuthCtx.Provider>
  );
}

export function RequireAuth({ role, redirectTo = "/login", children }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) {
    return <div className="p-6">Loading...</div>;
  }

  if (!user) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}
