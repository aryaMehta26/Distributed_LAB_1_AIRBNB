import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../app/auth";

export default function ProfileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const { user, logout } = useAuth();
  const API_BASE = import.meta?.env?.VITE_API_URL || "http://localhost:8000";
  const resolveImageUrl = (url) => {
    if (!url) return null;
    return url.startsWith('/uploads/') ? `${API_BASE}${url}` : url;
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const menuItems = [
    { label: "Help Center", href: "#" },
    { label: "Become a host", href: "#" },
    { label: "Refer a host", href: "#" },
    { label: "Find a co-host", href: "#" },
    { label: "Gift cards", href: "#" },
  ];

  const getProfileLink = () => {
    if (!user) return null;
    return user.role === "OWNER" ? "/owner/profile" : "/traveler/profile";
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="icon-btn flex items-center gap-2 p-1"
        aria-label="Profile menu"
        aria-expanded={isOpen}
      >
        {user?.avatar_url ? (
          <img
            src={resolveImageUrl(user.avatar_url)}
            alt="Avatar"
            className="w-6 h-6 rounded-full object-cover"
          />
        ) : (
          <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
            <span className="text-xs font-medium">
              {user ? user.name?.charAt(0) : "?"}
            </span>
          </div>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-lg border py-2 z-50">
          {user ? (
            <>
              <div className="px-4 py-2 border-b">
                <p className="font-medium">{user.name}</p>
                <p className="text-sm text-gray-600">{user.email}</p>
              </div>
              
              {/* Profile Link */}
              {getProfileLink() && (
                <Link
                  to={getProfileLink()}
                  className="block px-4 py-2 hover:bg-gray-50 text-sm font-medium text-gray-900"
                  onClick={() => setIsOpen(false)}
                >
                  Profile
                </Link>
              )}
              
              {/* Dashboard Link */}
              {user && (
                <Link
                  to={user.role === "OWNER" ? "/owner/dashboard" : "/traveler/dashboard"}
                  className="block px-4 py-2 hover:bg-gray-50 text-sm font-medium text-gray-900"
                  onClick={() => setIsOpen(false)}
                >
                  Dashboard
                </Link>
              )}
              
              {/* Traveler-specific links */}
              {user && user.role === "TRAVELER" && (
                <>
                  <Link
                    to="/traveler/favorites"
                    className="block px-4 py-2 hover:bg-gray-50 text-sm font-medium text-gray-900"
                    onClick={() => setIsOpen(false)}
                  >
                    Favorites
                  </Link>
                  <Link
                    to="/traveler/history"
                    className="block px-4 py-2 hover:bg-gray-50 text-sm font-medium text-gray-900"
                    onClick={() => setIsOpen(false)}
                  >
                    Travel History
                  </Link>
                </>
              )}
              
              {/* Owner-specific links */}
              {user && user.role === "OWNER" && (
                <Link
                  to="/owner/properties"
                  className="block px-4 py-2 hover:bg-gray-50 text-sm font-medium text-gray-900"
                  onClick={() => setIsOpen(false)}
                >
                  My Properties
                </Link>
              )}
              
              {menuItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="block px-4 py-2 hover:bg-gray-50 text-sm"
                >
                  {item.label}
                </a>
              ))}
              <div className="border-t mt-2 pt-2">
                <button
                  onClick={logout}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-50 text-sm"
                >
                  Log out
                </button>
              </div>
            </>
          ) : (
            <>
              {menuItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="block px-4 py-2 hover:bg-gray-50 text-sm"
                >
                  {item.label}
                </a>
              ))}
              <div className="border-t mt-2 pt-2">
                <a
                  href="/login"
                  className="block px-4 py-2 hover:bg-gray-50 text-sm"
                >
                  Log in
                </a>
                <a
                  href="/signup"
                  className="block px-4 py-2 hover:bg-gray-50 text-sm"
                >
                  Sign up
                </a>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
