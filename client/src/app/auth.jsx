import React, { createContext, useContext, useState, useEffect } from "react";
import { api } from "../lib/api";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Load user and token from localStorage on app start
    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("token");
    
    if (savedUser && savedToken) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        // Set token in axios headers
        api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
      } catch (error) {
        console.error("Error parsing saved user:", error);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }
    setReady(true);
  }, []);

  async function login(values) {
    try {
      const response = await api.post("/api/auth/login", {
        email: values.email,
        password: values.password
      });
      
      const { access_token, user: userData } = response.data;
      
      // Store token and user
      localStorage.setItem("token", access_token);
      localStorage.setItem("user", JSON.stringify(userData));
      
      // Set token in axios headers for future requests
      api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      
      setUser(userData);
      return userData;
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  }
  
  async function signup(values) {
    try {
      const response = await api.post("/api/auth/signup", values);
      return response.data;
    } catch (error) {
      console.error("Signup failed:", error);
      throw error;
    }
  }
  
  async function logout() {
    try {
      await api.post("/api/auth/logout");
    } catch (error) {
      console.error("Logout failed:", error);
    }
    
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    delete api.defaults.headers.common['Authorization'];
  }

  return (
    <AuthCtx.Provider value={{ user, setUser, login, signup, logout, ready }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function RequireAuth({ role, children }) {
  const { user, ready } = useAuth();
  if (!ready) return <div className="p-6">Loading...</div>;
  if (!user) return <div className="p-6">Please log in.</div>;
  if (role && user.role !== role) return <div className="p-6">Unauthorized.</div>;
  return children;
}
