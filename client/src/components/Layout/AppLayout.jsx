import { Outlet, Link } from "react-router-dom";
import { useAuth } from "../../app/auth";
import FloatingAgentButton from "../AIConcierge/FloatingAgentButton";
import AgentDrawer from "../AIConcierge/AgentDrawer";
import { useState } from "react";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="font-bold text-xl">Airbnb Proto</Link>
          <nav className="flex items-center gap-4">
            <Link to="/properties" className="hover:underline">Explore</Link>
            {user?.role === "TRAVELER" && (
              <>
                <Link to="/traveler/dashboard">Dashboard</Link>
                <Link to="/traveler/favorites">Favourites</Link>
                <Link to="/traveler/trips">Trips</Link>
              </>
            )}
            {user?.role === "OWNER" && (
              <>
                <Link to="/owner/dashboard">Owner</Link>
                <Link to="/owner/properties">My Properties</Link>
              </>
            )}
            {!user && <Link to="/login">Login</Link>}
            {!user && <Link to="/signup">Signup</Link>}
            {user && <button onClick={logout} className="px-3 py-1 rounded border">Logout</button>}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-4 py-6">
        <Outlet />
      </main>

      <AgentDrawer open={open} onClose={() => setOpen(false)} />
      <FloatingAgentButton onClick={() => setOpen(true)} />
    </div>
  );
}
