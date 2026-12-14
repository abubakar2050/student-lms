import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  CheckCircle,
  Play,
  ArrowRight
} from 'lucide-react';
import { toast } from 'react-toastify';
import courseService from '../services/courseService';
import enrollmentService from '../services/enrollmentService';
import progressService from '../services/progressService';

const UserDashboard = () => {
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [courseProgress, setCourseProgress] = useState({});
  const [completedCourses, setCompletedCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Run user data + courses in parallel
    Promise.all([loadUserData(), loadCourses()]);
  }, []);

  const loadUserData = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      if (!userData) {
        navigate('/login');
        return;
      }
      setUser(userData);
    } catch (error) {
      console.error('Error loading user data:', error);
      navigate('/login');
    }
  };

  const loadCourses = async () => {
    try {
      setLoading(true);

      // Fire both requests in parallel
      const [response] = await Promise.all([
        courseService.getCourses({ status: 'Published' }),
        loadEnrolledCoursesWithProgress()
      ]);

      if (response.success) {
        setCourses(response.data.courses || []);
      }

    } catch (error) {
      console.error('Error loading courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadEnrolledCoursesWithProgress = async () => {
    try {
      const enrollmentsResponse = await enrollmentService.getMyEnrollments();

      if (!enrollmentsResponse.success || !enrollmentsResponse.data) {
        setEnrolledCourses([]);
        setCourseProgress({});
        setCompletedCourses([]);
        return;
      }

      const approvedEnrollments = enrollmentsResponse.data.filter(
        enrollment => enrollment.status === 'approved'
      );

      if (approvedEnrollments.length === 0) {
        setEnrolledCourses([]);
        setCourseProgress({});
        setCompletedCourses([]);
        return;
      }

      const enrolledCoursesData = approvedEnrollments
        .filter(enrollment => enrollment && enrollment.course && enrollment.course._id)
        .map(enrollment => ({
          _id: enrollment.course._id,
          title: enrollment.course.title,
          description: enrollment.course.description,
          thumbnail: enrollment.course.thumbnail,
          instructor: enrollment.course.instructor,
          enrolledAt: enrollment.reviewedAt || enrollment.requestedAt
        }));

      setEnrolledCourses(enrolledCoursesData);
      await calculateCourseProgressUsingAPI(enrolledCoursesData);

    } catch (error) {
      console.error('Error loading enrolled courses:', error);
      setEnrolledCourses([]);
      setCourseProgress({});
      setCompletedCourses([]);
    }
  };

  const calculateCourseProgressUsingAPI = async (enrolledData) => {
    try {
      // Fetch all course progress in parallel instead of one-by-one
      const results = await Promise.all(
        enrolledData.map(async (course) => {
          try {
            const progressResponse = await progressService.getCourseProgress(course._id);
            if (progressResponse.success && progressResponse.data) {
              const { totalChapters, completedChapters, progressPercentage } = progressResponse.data;
              return {
                courseId: course._id,
                course,
                data: { totalContent: totalChapters, completedContent: completedChapters, progressPercentage: progressPercentage || 0 }
              };
            }
          } catch (_) {}
          return { courseId: course._id, course, data: { totalContent: 0, completedContent: 0, progressPercentage: 0 } };
        })
      );

      const progressData = {};
      const completed = [];
      for (const { courseId, course, data } of results) {
        progressData[courseId] = data;
        if (data.progressPercentage === 100) completed.push(course);
      }

      setCourseProgress(progressData);
      setCompletedCourses(completed);

    } catch (error) {
      console.error('Error calculating progress:', error);
    }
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0C2340] to-[#2a4a6c] text-white py-8">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, <span className="text-orange-300">{user?.name?.split(' ')[0]}</span>!
          </h1>
          <p className="text-white/80">Continue your learning journey</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <BookOpen className="w-8 h-8 text-blue-600" />
              <span className="text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full font-medium">Active</span>
            </div>
            <h3 className="text-3xl font-bold text-gray-900">{enrolledCourses.length}</h3>
            <p className="text-gray-600 text-sm">Enrolled Courses</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <span className="text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full font-medium">Done</span>
            </div>
            <h3 className="text-3xl font-bold text-gray-900">{completedCourses.length}</h3>
            <p className="text-gray-600 text-sm">Completed</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-8 h-8 text-orange-500" />
              <span className="text-sm text-orange-600 bg-orange-50 px-3 py-1 rounded-full font-medium">Ongoing</span>
            </div>
            <h3 className="text-3xl font-bold text-gray-900">{enrolledCourses.length - completedCourses.length}</h3>
            <p className="text-gray-600 text-sm">In Progress</p>
          </div>
        </div>

        {/* My Courses */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">My Courses</h2>
            <p className="text-sm text-gray-600 mt-1">Continue learning</p>
          </div>

          <div className="p-6">
            {enrolledCourses.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No courses yet</h3>
                <p className="text-gray-600 mb-6">Start learning by enrolling in a course</p>
                <button
                  onClick={() => navigate('/CoursesPage')}
                  className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors"
                >
                  Browse Courses
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {enrolledCourses.map((course) => {
                  const progress = courseProgress[course._id] || { progressPercentage: 0, totalContent: 0, completedContent: 0 };
                  const isCompleted = progress.progressPercentage === 100;

                  return (
                    <div
                      key={course._id}
                      className="border border-gray-200 rounded-xl overflow-hidden hover:border-blue-300 hover:shadow-lg transition-all duration-300 cursor-pointer"
                      onClick={() => navigate(`/course-access/${course._id}`)}
                    >
                      <img
                        src={course.thumbnail || "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400&h=200&fit=crop"}
                        alt={course.title}
                        className="w-full h-40 object-cover"
                      />
                      <div className="p-5">
                        <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 min-h-[48px]">
                          {course.title}
                        </h3>

                        {/* Progress Bar */}
                        <div className="space-y-2 mb-4">
                          <div className="flex items-center justify-between text-xs text-gray-600">
                            <span>{progress.completedContent}/{progress.totalContent} chapters</span>
                            <span className="font-bold text-blue-600">{progress.progressPercentage}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full transition-all duration-500 ${isCompleted ? 'bg-green-500' : 'bg-blue-500'
                                }`}
                              style={{ width: `${progress.progressPercentage}%` }}
                            ></div>
                          </div>
                        </div>

                        <button
                          onClick={() => navigate(`/course-access/${course._id}`)}
                          className={`w-full px-4 py-2.5 rounded-lg font-medium text-sm transition-all duration-300 flex items-center justify-center gap-2 ${isCompleted
                            ? 'bg-green-600 text-white hover:bg-green-700'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                        >
                          <Play className="w-4 h-4" />
                          {isCompleted ? 'Review Course' : 'Continue Learning'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
