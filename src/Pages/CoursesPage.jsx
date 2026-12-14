import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  User,
  CreditCard,
  BookOpen,
  Clock,
  Star,
  TrendingUp,
  Award,
  Play,
  Grid3x3,
  List,
  ChevronDown,
  AlertCircle
} from 'lucide-react';
import { toast } from 'react-toastify';
import courseService from '../services/courseService';
import enrollmentService from '../services/enrollmentService';
import authService from '../services/auth';
import PaymentModal from '../Components/PaymentModal';

export default function CoursesPage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [enrolling, setEnrolling] = useState({});
  const [enrollmentRequests, setEnrollmentRequests] = useState([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [sortBy, setSortBy] = useState('newest'); // newest, popular, price-low, price-high
  const navigate = useNavigate();

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const categoriesList = await courseService.getCategories();
      setCategories(categoriesList);
    } catch (error) {
      console.error('Error loading categories:', error);
      const fallbackCategories = ['Frontend', 'Backend', 'Database', 'Mobile', 'DevOps', 'AI/ML', 'Other'];
      setCategories(fallbackCategories);
    }
  };


  useEffect(() => {
    loadCourses();
    checkAuth();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadEnrollmentRequests();
    }
  }, [isAuthenticated]);

  const checkAuth = () => {
    const userData = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('userToken');

    if (userData && token) {
      setUser(userData);
      setIsAuthenticated(true);
    }
  };

  const loadCourses = async () => {
    try {
      setLoading(true);
      const response = await courseService.getCourses({ status: 'Published' });
      if (response.success) {
        setCourses(response.data.courses || response.data || []);
      }
    } catch (error) {
      console.error('Error loading courses:', error);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const loadEnrollmentRequests = async () => {
    try {
      const response = await enrollmentService.getMyEnrollments();
      if (response.success) {
        setEnrollmentRequests(response.data || []);
      }
    } catch (error) {
      console.error('Error loading enrollment requests:', error);
    }
  };

  const handlePurchaseCourse = (course) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSelectedCourse(course);
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = (data) => {
    setShowPaymentModal(false);
    setSelectedCourse(null);
    loadEnrollmentRequests();
    const userData = JSON.parse(localStorage.getItem('user'));
    if (userData && data.enrollment && data.course && data.course._id) {
      userData.enrolledCourses = userData.enrolledCourses || [];
      userData.enrolledCourses.push({
        course: data.course._id,
        enrolledAt: new Date(),
        progress: 0
      });
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    }
  };

  const handleEnrollCourse = async (courseId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      setEnrolling(prev => ({ ...prev, [courseId]: true }));
      const response = await enrollmentService.requestEnrollment(courseId);
      if (response.success) {
        toast.success('Enrollment request submitted successfully!');
        await loadEnrollmentRequests();
      }
    } catch (error) {
      console.error('Error enrolling in course:', error);
      toast.error(error.message || 'Failed to enroll in course');
    } finally {
      setEnrolling(prev => ({ ...prev, [courseId]: false }));
    }
  };

  const getEnrollmentStatus = (courseId) => {
    const enrollment = enrollmentRequests.find(req => req.course && req.course._id === courseId);
    return enrollment ? enrollment.status : null;
  };

  const isEnrolled = (courseId) => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData || !userData.enrolledCourses) return false;
    return userData.enrolledCourses.some(enrollment =>
      enrollment.course.toString() === courseId
    );
  };

  // Filter and sort courses — placed here so isEnrolled/getEnrollmentStatus are in scope
  const filteredCourses = courses
    .filter(course => {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = !searchTerm || (
        course.title?.toLowerCase().includes(searchLower) ||
        course.instructor?.toLowerCase().includes(searchLower) ||
        course.category?.toLowerCase().includes(searchLower) ||
        course.description?.toLowerCase().includes(searchLower)
      );
      const matchesCategory = activeCategory === 'all' || course.category === activeCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      // Enrolled/approved courses always first
      const aEnrolled = isEnrolled(a._id) || getEnrollmentStatus(a._id) === 'approved' ? 0 : 1;
      const bEnrolled = isEnrolled(b._id) || getEnrollmentStatus(b._id) === 'approved' ? 0 : 1;
      if (aEnrolled !== bEnrolled) return aEnrolled - bEnrolled;

      // Within same tier apply selected sort
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'popular':
          return (b.enrolledCount || 0) - (a.enrolledCount || 0);
        case 'newest':
        default:
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
    });

  const CourseCard = ({ course }) => {
    const isEnrolling = enrolling[course._id];
    const enrollmentStatus = getEnrollmentStatus(course._id);
    const enrolled = isEnrolled(course._id);

    const getEnrollmentButton = () => {
      if (enrolled || enrollmentStatus === 'approved') {
        return (
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/course-access/${course._id}`);
            }}
            className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-green-500/30 transition-all duration-300 flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4" />
            Access Course
          </button>
        );
      }

      if (enrollmentStatus === 'pending') {
        return (
          <button
            disabled
            className="w-full bg-yellow-500 text-white px-4 py-3 rounded-xl font-semibold cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Clock className="w-4 h-4" />
            Pending Approval
          </button>
        );
      }

      if (enrollmentStatus === 'rejected') {
        return (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleEnrollCourse(course._id);
            }}
            disabled={isEnrolling}
            className="w-full bg-red-600 text-white px-4 py-3 rounded-xl font-semibold hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            {isEnrolling ? 'Requesting...' : 'Re-request'}
          </button>
        );
      }

      return (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handlePurchaseCourse(course);
          }}
          disabled={isEnrolling}
          className="w-full bg-gradient-to-r from-orange-300 to-[#D5AF72] text-[#0C2340] px-4 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-orange-300/30 transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <CreditCard className="w-4 h-4" />
          {isEnrolling ? 'Processing...' : `Purchase - £ ${course.price}`}
        </button>
      );
    };

    return (
      <div
        className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:border-blue-200 transition-all duration-300 cursor-pointer flex flex-col h-full"
        onClick={() => {
          if (enrolled || enrollmentStatus === 'approved') {
            navigate(`/course-access/${course._id}`);
          } else {
            navigate(`/course-detail/${course._id}`);
          }
        }}
      >
        <div className="relative overflow-hidden flex-shrink-0">
          <img
            src={course.thumbnail || "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400&h=250&fit=crop"}
            alt={course.title}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-3 left-3">
            <span className="bg-gradient-to-r from-orange-300 to-[#D5AF72] text-[#0C2340] px-3 py-1 rounded-full text-xs font-bold shadow-lg">
              {course.category}
            </span>
          </div>
          {course.level && (
            <div className="absolute top-3 right-3">
              <span className="bg-white/90 backdrop-blur-sm text-gray-700 px-3 py-1 rounded-full text-xs font-medium shadow-lg">
                {course.level}
              </span>
            </div>
          )}
        </div>

        <div className="p-5 flex-1 flex flex-col">
          <h3 className="font-bold text-lg text-gray-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors min-h-[56px]">
            {course.title}
          </h3>

          <div className="flex-1">
            {course.instructor && course.instructor.trim() && (
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm text-gray-600 font-medium truncate">{course.instructor}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 mb-4 text-sm text-gray-600 mt-auto">
            <div className="flex items-center gap-1">
              <BookOpen className="w-4 h-4" />
              <span>
                {course.parts && course.parts.length > 0
                  ? `${course.parts.length} ${course.parts.length === 1 ? 'part' : 'parts'}`
                  : `${course.chaptersCount || 0} lessons`}
              </span>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4 mt-2">
            {getEnrollmentButton()}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50">
      {/* Issue Report Sticker */}
      <div className="fixed bottom-6 right-6 z-50 animate-bounce">
        <button
          onClick={() => navigate('/report-issue')}
          className="bg-gradient-to-r from-orange-400 to-orange-500 text-white px-6 py-4 rounded-2xl shadow-2xl hover:shadow-orange-500/50 transition-all duration-300 flex items-center gap-3 group hover:scale-105 transform"
        >
          <div className="bg-white/20 rounded-full p-2">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="text-left">
            <p className="font-bold text-sm">Report an Issue</p>
            <p className="text-xs opacity-90">Click to report</p>
          </div>
          <div className="bg-white/20 rounded-full p-1 group-hover:translate-x-1 transition-transform">
            <ChevronDown className="w-4 h-4 rotate-[-90deg]" />
          </div>
        </button>
      </div>

      {/* Hero Header */}
      <div className="bg-gradient-to-r from-[#0C2340] via-[#1a3a5c] to-[#2a4a6c] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-bold mb-4">
              Explore Our <span className="text-orange-300">Courses</span>
            </h1>
            <p className="text-xl text-white/80 mb-8">
              Discover world-class courses to advance your career
            </p>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search for courses, instructors, or topics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-12 pr-4 py-4 border-0 rounded-2xl shadow-lg focus:ring-2 focus:ring-orange-300 text-white placeholder-white/70 text-base bg-white/10 backdrop-blur-sm"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600"
                >
                  <span className="text-2xl">&times;</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters & Controls */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            {/* Categories */}
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Categories</h3>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setActiveCategory('all')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${activeCategory === 'all'
                    ? 'bg-gradient-to-r from-orange-300 to-[#D5AF72] text-[#0C2340] shadow-lg shadow-orange-300/30'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  All Courses
                </button>
                {categories.slice(0, 6).map(category => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${activeCategory === category
                      ? 'bg-gradient-to-r from-orange-300 to-[#D5AF72] text-[#0C2340] shadow-lg shadow-orange-300/30'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort & View Controls */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none bg-gray-100 text-gray-700 px-4 py-2 pr-10 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="newest">Newest First</option>
                  <option value="popular">Most Popular</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 pointer-events-none" />
              </div>

              <div className="flex items-center gap-2 bg-gray-100 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                  <Grid3x3 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                  <List className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {searchTerm ? `Search Results` : activeCategory === 'all' ? 'All Courses' : activeCategory}
            </h2>
            <p className="text-gray-600 mt-1">
              {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''} available
            </p>
          </div>
        </div>

        {/* Courses Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">Loading courses...</p>
            </div>
          </div>
        ) : filteredCourses.length > 0 ? (
          <div className={`grid gap-6 ${viewMode === 'grid'
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
            : 'grid-cols-1'
            }`}>
            {filteredCourses.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <BookOpen className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No courses found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm
                ? `No courses match "${searchTerm}". Try a different search term.`
                : 'No courses available in this category.'
              }
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="bg-gradient-to-r from-orange-300 to-[#D5AF72] text-[#0C2340] px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-orange-300/30 transition-all duration-300"
              >
                Clear Search
              </button>
            )}
          </div>
        )}
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => {
          setShowPaymentModal(false);
          setSelectedCourse(null);
        }}
        course={selectedCourse}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
}