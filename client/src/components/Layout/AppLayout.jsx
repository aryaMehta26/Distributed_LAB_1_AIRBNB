import { Outlet, Link, useLocation } from "react-router-dom";
import { useAuth } from "../../app/auth";
import FloatingAgentButton from "../AIConcierge/FloatingAgentButton";
import AgentDrawer from "../AIConcierge/AgentDrawer";
import ProfileMenu from "./ProfileMenu";
import { useState, useEffect } from "react";

export default function AppLayout() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    function handleScroll() {
      setHasScrolled(window.scrollY > 8);
    }

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const categories = [
    { label: "Homes", path: "/properties" },
    { label: "Experiences", path: "/experiences" },
    { label: "Services", path: "/services" },
    { 
      label: "Favorites", 
      path: user?.role === "OWNER" ? "/owner/favorites" : "/traveler/favorites" 
    },
  ];

  const isActiveCategory = (path) => {
    if (path === "/properties") {
      return location.pathname === "/" || location.pathname.startsWith("/properties");
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Skip Link for Accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      
      <header className={`bg-white sticky top-0 z-20 transition-all duration-200 ${
        hasScrolled ? "shadow-md py-2" : "border-b py-3"
      }`}>
        <div className="container mx-auto px-4 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">A</span>
            </div>
            <span className="ml-2 font-bold text-xl text-red-500">airbnb</span>
          </Link>

          {/* Category Rail */}
          <nav className="hidden md:flex items-center gap-8">
            {categories.map((category) => (
              <Link
                key={category.path}
                to={category.path}
                className={`relative py-2 text-sm font-medium transition-colors ${
                  isActiveCategory(category.path)
                    ? "text-black"
                    : "text-gray-600 hover:text-black"
                }`}
              >
                {category.label}
                {isActiveCategory(category.path) && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black" />
                )}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <Link 
              to="/signup?role=OWNER"
              className="hidden md:block px-4 py-2 text-sm font-medium hover:bg-gray-100 rounded-full transition-colors"
            >
              Become a host
            </Link>
            <button className="icon-btn" aria-label="Language and currency">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.974 6 7.5 6A1.5 1.5 0 019 7.5V8a2 2 0 004 0 2 2 0 011.523-1.943A5.977 5.977 0 0116 10c0 .34-.028.675-.083 1H15a2 2 0 00-2 2v2.197A5.973 5.973 0 0110 16v-2a2 2 0 00-2-2 2 2 0 01-2-2 2 2 0 00-1.668-1.973z" clipRule="evenodd" />
              </svg>
            </button>
            <ProfileMenu />
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <AgentDrawer isOpen={open} onClose={() => setOpen(false)} />
      <FloatingAgentButton onClick={() => setOpen(true)} isOpen={open} />
    </div>
  );
}
