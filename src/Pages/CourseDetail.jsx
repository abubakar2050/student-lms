import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Play,
  Clock,
  CheckCircle,
  Award,
  ArrowLeft,
  User,
  CreditCard,
  Lock,
  Globe,
  FileText,
  ChevronRight
} from 'lucide-react';
import { toast } from 'react-toastify';
import courseService from '../services/courseService';
import chapterService from '../services/chapterService';
import quizService from '../services/quizService';
import enrollmentService from '../services/enrollmentService';
import PaymentModal from '../Components/PaymentModal';

const CourseDetail = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrollmentStatus, setEnrollmentStatus] = useState(null);
  const [enrolling, setEnrolling] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    checkAuth();
    loadCourseData();
  }, [courseId]);

  useEffect(() => {
    if (isAuthenticated && user) {
      checkEnrollment(user);
    }
  }, [isAuthenticated, user]);

  const checkAuth = async () => {
    const userData = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('userToken');

    if (userData && token) {
      setUser(userData);
      setIsAuthenticated(true);
      await checkEnrollment(userData);
    }
  };

  const checkEnrollment = async (userData = null) => {
    const currentUser = userData || user;
    if (!currentUser) return;

    try {
      const response = await enrollmentService.checkEnrollment(courseId);
      if (response.success) {
        const { isEnrolled, enrollmentStatus } = response.data;
        setIsEnrolled(isEnrolled);
        setEnrollmentStatus(enrollmentStatus);
      }
    } catch (error) {
      const userToCheck = userData || JSON.parse(localStorage.getItem('user'));
      if (userToCheck && userToCheck.enrolledCourses) {
        const enrolled = userToCheck.enrolledCourses.some(enrollment =>
          enrollment.course.toString() === courseId
        );
        setIsEnrolled(enrolled);
        if (enrolled) {
          setEnrollmentStatus('approved');
        }
      }
    }
  };

  const loadCourseData = async () => {
    try {
      setLoading(true);

      const courseResponse = await courseService.getPublicCourse(courseId);
      if (courseResponse.success) {
        setCourse(courseResponse.data);
      }

      try {
        const chaptersResponse = await chapterService.getChaptersByCourse(courseId);
        if (chaptersResponse.success) {
          setChapters(chaptersResponse.data);
        }
      } catch (error) {
        setChapters([]);
      }

      try {
        const quizzesResponse = await quizService.getQuizzesByCourse(courseId);
        if (quizzesResponse.success) {
          setQuizzes(quizzesResponse.data);
        }
      } catch (error) {
        setQuizzes([]);
      }

    } catch (error) {
      toast.error('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const handlePartClick = (partId) => {
    if (!isAuthenticated) {
      toast.info('Please login to access course content');
      navigate('/login');
      return;
    }
    if (!isEnrolled) {
      setShowPaymentModal(true);
      return;
    }
    navigate(`/course-access/${courseId}/part/${partId}`);
  };

  const handlePurchaseCourse = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setShowPaymentModal(true);
  };

  const handleEnrollCourse = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      setEnrolling(true);
      const response = await enrollmentService.requestEnrollment(courseId);
      if (response.success) {
        toast.success('Enrollment request submitted successfully!');
        setEnrollmentStatus('pending');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to enroll in course');
    } finally {
      setEnrolling(false);
    }
  };

  const handlePaymentSuccess = (data) => {
    setShowPaymentModal(false);
    setIsEnrolled(true);
    setEnrollmentStatus('approved');
    toast.success('Payment successful! You now have access to this course.');
  };

  const getEnrollmentButton = () => {
    if (isEnrolled || enrollmentStatus === 'approved') {
      return (
        <button
          onClick={() => navigate(`/course-access/${courseId}`)}
          className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2"
        >
          <Play className="w-5 h-5" />
          Start Learning
        </button>
      );
    }

    if (enrollmentStatus === 'pending') {
      return (
        <button
          disabled
          className="w-full bg-yellow-500 text-white px-6 py-3 rounded-xl font-semibold cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Clock className="w-5 h-5" />
          Pending Approval
        </button>
      );
    }

    if (!isAuthenticated) {
      return (
        <button
          onClick={() => navigate('/login')}
          className="w-full bg-gradient-to-r from-orange-300 to-[#D5AF72] text-[#0C2340] px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2"
        >
          <CreditCard className="w-5 h-5" />
          Login to Purchase
        </button>
      );
    }

    return (
      <button
        onClick={handlePurchaseCourse}
        className="w-full bg-gradient-to-r from-orange-300 to-[#D5AF72] text-[#0C2340] px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2"
      >
        <CreditCard className="w-5 h-5" />
        Purchase - £ {course?.price}
      </button>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Course not found</p>
          <button
            onClick={() => navigate('/CoursesPage')}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700"
          >
            Browse Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0C2340] to-[#2a4a6c] text-white py-8">
        <div className="max-w-6xl mx-auto px-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-white/80 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <div className="flex items-start gap-2 mb-3">
            <span className="bg-orange-300/20 text-orange-300 px-3 py-1 rounded-full text-sm font-medium">
              {course.category}
            </span>
            <span className="bg-white/10 text-white px-3 py-1 rounded-full text-sm">
              {course.level || 'Advanced'}
            </span>
          </div>

          <h1 className="text-3xl font-bold mb-3">{course.title}</h1>
          <p className="text-white/80 mb-4">{course.description}</p>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            {course.instructor && (
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                <span>{course.instructor}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span>{course.parts?.length > 0 ? `${course.parts.length} Parts` : `${chapters.length} Chapters`}</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4" />
              <span>{quizzes.length} Quizzes</span>
            </div>
            {/* <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>{course.duration || '40'} hours</span>
            </div> */}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left - Course Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Chapters */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold mb-4">Course Content</h2>

              {course.parts && course.parts.length > 0 ? (
                <div className="space-y-4">
                  {course.parts.map((part, index) => (
                    <div
                      key={part._id}
                      onClick={() => handlePartClick(part._id)}
                      className="border border-gray-200 rounded-lg p-4 hover:border-[#D5AF72] hover:bg-gray-50 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 flex-1">
                          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-orange-200 transition-colors">
                            <span className="text-sm font-bold text-orange-600">{index + 1}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 group-hover:text-[#D5AF72] transition-colors">{part.title}</h3>
                            <p className="text-sm text-gray-600 line-clamp-1">{part.description}</p>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-xs text-gray-400 flex items-center gap-1">
                                <BookOpen className="w-3 h-3" />
                                {part.topics?.length || 0} Topics
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 ml-4">
                          {!isEnrolled ? (
                            <div className="flex items-center gap-2 text-gray-400">
                              <span className="text-xs font-medium uppercase tracking-wider">
                                {!isAuthenticated ? 'Login to view' : 'Unlock Now'}
                              </span>
                              <Lock className="w-4 h-4" />
                            </div>
                          ) : (
                            <div className="bg-[#D5AF72] text-white p-2 rounded-lg group-hover:bg-[#c9a366] transition-colors">
                              <ChevronRight className="w-5 h-5" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : chapters.length > 0 ? (
                <div className="space-y-3">
                  {chapters.map((chapter, index) => (
                    <div
                      key={chapter._id}
                      onClick={() => !isEnrolled ? handlePurchaseCourse() : navigate(`/chapter/${chapter._id}`)}
                      className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <span className="text-sm font-bold text-blue-600">{index + 1}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900">{chapter.title}</h3>
                            <p className="text-sm text-gray-600 line-clamp-1">{chapter.description}</p>
                          </div>
                        </div>
                        {isEnrolled ? (
                          <div className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2 ml-4">
                            <Play className="w-4 h-4" />
                            Start
                          </div>
                        ) : (
                          <Lock className="w-5 h-5 text-gray-400 ml-4" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No content available</p>
              )}
            </div>
          </div>

          {/* Right - Sidebar */}
          <div className="space-y-6">
            {/* Purchase Card */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden sticky top-6">
              <img
                src={course.thumbnail || "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400&h=200&fit=crop"}
                alt={course.title}
                className="w-full h-40 object-cover"
              />
              <div className="p-6">
                <div className="mb-4">
                  <span className="text-3xl font-bold text-gray-900">£{course.price}</span>
                </div>
                {getEnrollmentButton()}
              </div>
            </div>

            {/* Quizzes */}
            {quizzes.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-bold mb-4">Quizzes</h3>
                <div className="space-y-3">
                  {quizzes.map((quiz) => (
                    <div key={quiz._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 truncate">{quiz.title}</p>
                        <p className="text-xs text-gray-500">{quiz.totalQuestions || 0} questions</p>
                      </div>
                      {isEnrolled ? (
                        <button
                          onClick={() => navigate(`/quiz/${quiz._id}`)}
                          className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700 ml-2"
                        >
                          Start
                        </button>
                      ) : (
                        <Lock className="w-4 h-4 text-gray-400 ml-2" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Course Info */}

          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        course={course}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
};

export default CourseDetail;
