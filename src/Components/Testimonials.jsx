import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import authService from '../services/auth';

const Testimonials = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check authentication status
    const checkAuth = () => {
      const userData = JSON.parse(localStorage.getItem('user'));
      const isAuth = authService.isAuthenticated();
      setIsAuthenticated(isAuth);
      setUser(userData);
    };

    checkAuth();

    // Listen for auth state changes
    const handleAuthChange = () => {
      checkAuth();
    };

    window.addEventListener('authStateChanged', handleAuthChange);
    
    return () => {
      window.removeEventListener('authStateChanged', handleAuthChange);
    };
  }, []);

  const handleStartLearning = () => {
    if (isAuthenticated) {
      // Navigate to dashboard for logged-in users
      navigate('/dashboard');
    }
  };

  const handleViewCourses = () => {
    navigate('/CoursesPage');
  };

  const testimonials = [
    {
      id: 1,
      name: "Sarah Johnson",
      role: "Software Engineer",
      company: "Google",
      image: "https://plus.unsplash.com/premium_photo-1683140820086-0dc208d23ab2?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      rating: 5,
      text: "EduPlatform transformed my career completely. The courses are well-structured, the instructors are knowledgeable, and the hands-on projects helped me land my dream job at Google. I couldn't have done it without this platform!"
    },
    {
      id: 2,
      name: "Michael Chen",
      role: "Data Scientist",
      company: "Microsoft",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face",
      rating: 5,
      text: "The quality of education here is exceptional. The data science courses are comprehensive and up-to-date with industry standards. The community support and mentorship opportunities are invaluable."
    },
    {
      id: 3,
      name: "Emily Rodriguez",
      role: "UX Designer",
      company: "Apple",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop&crop=face",
      rating: 5,
      text: "As a career changer, I was nervous about learning design from scratch. EduPlatform made the transition smooth with their beginner-friendly approach and real-world projects. Now I'm designing for Apple!"
    },
    {
      id: 4,
      name: "David Thompson",
      role: "Full Stack Developer",
      company: "Netflix",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face",
      rating: 5,
      text: "The full-stack development course was exactly what I needed. The curriculum covers everything from frontend to backend, and the capstone project gave me the confidence to apply to top tech companies."
    },
    {
      id: 5,
      name: "Lisa Wang",
      role: "Product Manager",
      company: "Amazon",
      image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=80&h=80&fit=crop&crop=face",
      rating: 5,
      text: "The product management track is outstanding. The case studies and real-world scenarios prepared me perfectly for my role at Amazon. The instructors have industry experience that shows in their teaching."
    },
    {
      id: 6,
      name: "James Wilson",
      role: "DevOps Engineer",
      company: "Tesla",
      image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=80&h=80&fit=crop&crop=face",
      rating: 5,
      text: "EduPlatform's DevOps course is top-notch. The hands-on labs with AWS and Docker gave me practical skills that I use daily at Tesla. Highly recommend for anyone looking to break into DevOps."
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            What Our <span className="text-[#D5AF72]">Students</span> Say
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Join thousands of successful graduates who have transformed their careers with our world-class education platform.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <div 
              key={testimonial.id}
              className="bg-gray-50 rounded-2xl p-8 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 relative"
            >
              {/* Quote Icon */}
              <div className="absolute top-6 right-6">
                <Quote className="h-8 w-8 text-[#D5AF72] opacity-20" />
              </div>

              {/* Rating */}
              <div className="flex items-center mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                ))}
              </div>

              {/* Testimonial Text */}
              <p className="text-gray-700 mb-6 leading-relaxed text-sm">
                "{testimonial.text}"
              </p>

              {/* Author Info */}
              <div className="flex items-center">
                <img
                  src={testimonial.image}
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full object-cover mr-4"
                />
                <div>
                  <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                  <p className="text-sm text-gray-600">{testimonial.role}</p>
                  <p className="text-sm text-[#D5AF72] font-medium">{testimonial.company}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-20 bg-gradient-to-r from-[#D5AF72] to-[#0C2340] rounded-2xl p-8 md:p-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center text-white">
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">98%</div>
              <div className="text-lg opacity-90">Success Rate</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">50K+</div>
              <div className="text-lg opacity-90">Happy Students</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">4.9/5</div>
              <div className="text-lg opacity-90">Average Rating</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold mb-2">95%</div>
              <div className="text-lg opacity-90">Job Placement</div>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center mt-16">
          <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
            Ready to Start Your Success Story?
          </h3>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Join our community of successful learners and take the first step towards your dream career.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isAuthenticated && (
              <button 
                onClick={handleStartLearning}
                className="bg-[#0C2340] text-[#F8F8F4] px-8 py-4 rounded-xl font-semibold hover:bg-[#D5AF72] hover:text-[#0C2340] transition-colors duration-300 flex items-center justify-center"
              >
                Start Learning Today
              </button>
            )}
            <button 
              onClick={handleViewCourses}
              className="border-2 border-[#D5AF72] text-[#D5AF72] px-8 py-4 rounded-xl font-semibold hover:bg-[#D5AF72] hover:text-[#0C2340] transition-colors duration-300"
            >
              View All Courses
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
