import React, { useState, useEffect } from "react";
import { Menu, X, User, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import authService from "../services/auth";
import logo from "/logo.png";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const isImpersonating = authService.isImpersonating();
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuthState = () => {
      const userData = JSON.parse(localStorage.getItem('user'));
      const token = localStorage.getItem('userToken');

      if (userData && token) {
        setUser(userData);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    };

    // Check auth state on component mount
    checkAuthState();

    // Listen for storage changes (when user logs in from another tab/window)
    const handleStorageChange = (e) => {
      if (e.key === 'user' || e.key === 'userToken') {
        checkAuthState();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Listen for custom auth events (when user logs in from same tab)
    const handleAuthChange = () => {
      checkAuthState();
    };

    window.addEventListener('authStateChanged', handleAuthChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('authStateChanged', handleAuthChange);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Show navbar when at top or scrolling up
      if (currentScrollY < lastScrollY || currentScrollY < 10) {
        setIsVisible(true);
      }
      // Hide navbar when scrolling down
      else if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);

    // Dispatch custom event to notify other components of auth state change
    window.dispatchEvent(new CustomEvent('authStateChanged'));

    navigate('/');
  };

  return (
    <nav className={`w-full bg-[#173455] px-3 sm:px-4 lg:px-3 py-1.5 sm:py-2 fixed z-50 transition-transform duration-300 ${isVisible ? 'translate-y-0' : '-translate-y-full'}`} style={{ top: isImpersonating ? '48px' : '0' }}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center">
          <a href="/" className="flex items-center space-x-2 sm:space-x-3 hover:opacity-90 transition-opacity duration-200">
            <img
              src={logo}
              alt="Clientele Institute"
              className="h-16 w-16 sm:h-20 sm:w-20 object-contain"
            />
            <span className="text-white text-base sm:text-lg font-bold tracking-tight">
              Clientele Institute of Excellence
            </span>
          </a>
        </div>

        {/* Desktop Menu */}
        <div className="hidden lg:flex items-center space-x-6 xl:space-x-8 text-white font-medium">
          <a href="/" className="hover:text-orange-200 transition-colors duration-200 text-sm xl:text-base">
            Home
          </a>
          <a href="/programmes" className="hover:text-orange-200 transition-colors duration-200 text-sm xl:text-base">
            Programmes
          </a>
          <a href="/CoursesPage" className="hover:text-orange-200 transition-colors duration-200 text-sm xl:text-base">
            Courses
          </a>
          <a href="/live-sessions" className="hover:text-orange-200 transition-colors duration-200 text-sm xl:text-base">
            Live Sessions
          </a>
          <a href="/AboutUsPage" className="hover:text-orange-200 transition-colors duration-200 text-sm xl:text-base">
            About Us
          </a>
          <a href="/contact" className="hover:text-orange-200 transition-colors duration-200 text-sm xl:text-base">
            Contact
          </a>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="lg:hidden flex items-center">
          <button
            onClick={toggleMenu}
            className="text-white hover:text-orange-200 focus:outline-none p-1"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>
        </div>

        {/* Desktop Buttons */}
        <div className="hidden lg:flex items-center space-x-3 xl:space-x-4">
          {isAuthenticated ? (
            <div className="flex items-center space-x-3 xl:space-x-4">

              <button
                onClick={() => navigate('/dashboard')}
                className="bg-[#F8F8F4] text-[#0C2340] px-3 xl:px-4 py-1.5 xl:py-2 rounded-lg font-semibold hover:bg-[#D5AF72] hover:text-[#F8F8F4] transition-colors duration-200 text-xs xl:text-sm"
              >
                Dashboard
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1 xl:space-x-2 text-white hover:text-orange-200 transition-colors duration-200"
              >
                <LogOut className="h-4 w-4" />
                <span className="text-xs xl:text-sm hidden xl:inline">Logout</span>
              </button>
            </div>
          ) : (
            <a
              href="/login"
              className="bg-[#F8F8F4] text-[#0C2340] px-4 xl:px-6 py-2 xl:py-2.5 rounded-xl xl:rounded-2xl font-semibold hover:bg-[#D5AF72] hover:text-[#F8F8F4] transition-colors duration-200 text-xs xl:text-sm"
            >
              Login
            </a>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-[#173455] shadow-lg rounded-b-xl sm:rounded-b-2xl px-3 sm:px-4 py-4 sm:py-6 mt-2">
          <div className="flex flex-col space-y-3 sm:space-y-4">
            <a
              href="/"
              className="text-white font-medium hover:text-orange-200 transition-colors duration-200 text-sm sm:text-base py-1"
              onClick={toggleMenu}
            >
              Home
            </a>
            <a
              href="/programmes"
              className="text-white font-medium hover:text-orange-200 transition-colors duration-200 text-sm sm:text-base py-1"
              onClick={toggleMenu}
            >
              Programmes
            </a>
            <a
              href="/CoursesPage"
              className="text-white font-medium hover:text-orange-200 transition-colors duration-200 text-sm sm:text-base py-1"
              onClick={toggleMenu}
            >
              Courses
            </a>
            <a
              href="/live-sessions"
              className="text-white font-medium hover:text-orange-200 transition-colors duration-200 text-sm sm:text-base py-1"
              onClick={toggleMenu}
            >
              Live Sessions
            </a>
            <a
              href="/AboutUsPage"
              className="text-white font-medium hover:text-orange-200 transition-colors duration-200 text-sm sm:text-base py-1"
              onClick={toggleMenu}
            >
              About Us
            </a>
            <a
              href="/contact"
              className="text-white font-medium hover:text-orange-200 transition-colors duration-200 text-sm sm:text-base py-1"
              onClick={toggleMenu}
            >
              Contact
            </a>
            <div className="flex flex-col space-y-2 sm:space-y-3 pt-3 sm:pt-4 border-t border-gray-300">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center space-x-2 text-white mb-2">
                    <User className="h-4 w-4 sm:h-5 sm:w-5" />
                    <span className="font-medium text-sm sm:text-base">{user?.name}</span>
                  </div>
                  <button
                    onClick={() => {
                      navigate('/dashboard');
                      toggleMenu();
                    }}
                    className="bg-[#F8F8F4] text-[#0C2340] px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl font-semibold hover:bg-[#D5AF72] hover:text-[#F8F8F4] transition-colors duration-200 text-center text-sm sm:text-base"
                  >
                    Dashboard
                  </button>
                  <button
                    onClick={() => {
                      handleLogout();
                      toggleMenu();
                    }}
                    className="flex items-center justify-center space-x-2 text-white hover:text-orange-200 transition-colors duration-200 text-sm sm:text-base py-2"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <a
                  href="/login"
                  className="bg-[#F8F8F4] text-[#0C2340] px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl font-semibold hover:bg-[#D5AF72] hover:text-[#F8F8F4] transition-colors duration-200 text-center text-sm sm:text-base"
                  onClick={toggleMenu}
                >
                  Login
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}