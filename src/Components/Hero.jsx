import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Play, Users, Award, Clock, ArrowRight } from "lucide-react";
import AOS from "aos";
import "aos/dist/aos.css";

export default function Hero() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
    checkAuthStatus();

    // Listen for authentication state changes
    const handleAuthStateChange = () => {
      checkAuthStatus();
    };

    window.addEventListener('authStateChanged', handleAuthStateChange);

    return () => {
      window.removeEventListener('authStateChanged', handleAuthStateChange);
    };
  }, []);

  const checkAuthStatus = () => {
    const userData = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('userToken');

    if (userData && token) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  };

  const handleJoinForFree = () => {
    navigate('/login');
  };

  return (
    <section className="relative bg-[#173455] text-white py-10 sm:py-14 lg:py-20 overflow-hidden rounded-b-[20px] sm:rounded-b-[30px] lg:rounded-b-[40px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-8 lg:gap-12">
          {/* Left Side Text */}
          <div className="max-w-xl text-center lg:text-left" data-aos="fade-right">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-4 sm:mb-6">
              <span className="text-orange-300">Transform</span> Your Future
              <span className="block">with Online Learning</span>
            </h1>
            <p className="text-lg sm:text-xl text-white/90 mb-6 sm:mb-8 leading-relaxed">
              Discover a world of knowledge with EduPlatform, where interactive and engaging courses empower you to achieve your goals.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start" data-aos="fade-up" data-aos-delay="200">
              {!isAuthenticated && (
                <button
                  onClick={handleJoinForFree}
                  className="bg-white text-[#D5AF72] px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-bold hover:bg-gray-100 transition-colors inline-flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  Join for Free
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              )}
              {isAuthenticated && (
                <button
                  onClick={() => navigate('/dashboard')}
                  className="bg-white text-[#D5AF72] px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-bold hover:bg-gray-100 transition-colors inline-flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  Go to Dashboard
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              )}
              <button className="group flex items-center justify-center gap-2 sm:gap-3 text-white font-semibold hover:text-[#D5AF72] transition-colors px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base">
                <div className="bg-white/20 backdrop-blur text-white rounded-full p-2 sm:p-3 group-hover:bg-white/30 transition-all duration-300">
                  <Play size={16} fill="currentColor" className="sm:w-5 sm:h-5" />
                </div>
                <span>Watch Our Story</span>
              </button>
            </div>
          </div>

          {/* Right Side with Image */}
          <div className="relative mt-8 sm:mt-12 lg:mt-0" data-aos="fade-left">
            {/* Main Image */}
            <img
              src="/HEROIMG.png"
              alt="Learning platform"
              className="relative z-10 w-full max-w-[380px] sm:max-w-md mx-auto lg:mx-0 rounded-xl sm:rounded-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
}