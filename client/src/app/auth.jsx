import React, { createContext, useContext, useState, useEffect } from "react";
import { api } from "../lib/api";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Optional: fetch session user if backend adds /api/auth/me
    setReady(true);
  }, []);

  async function login(values) {
    // Mock login for now
    const mockUser = {
      id: 1,
      name: values.email.includes("owner") ? "Owner User" : "Traveler User",
      email: values.email,
      role: values.email.includes("owner") ? "OWNER" : "TRAVELER"
    };
    setUser(mockUser);
    return mockUser;
  }
  async function signup(values) {
    // Mock signup for now
    return { message: "Account created successfully" };
  }
  async function logout() {
    setUser(null);
  }

  return (
    <AuthCtx.Provider value={{ user, setUser, login, signup, logout, ready }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function RequireAuth({ role, children }) {
  const { user, ready } = useAuth();
  if (!ready) return null;
  if (!user) return <div className="p-6">Please log in.</div>;
  if (role && user.role !== role) return <div className="p-6">Unauthorized.</div>;
  return children;
}
