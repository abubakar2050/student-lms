import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Video, FileQuestion, Users } from 'lucide-react';
import adminService from '../../services/adminService';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await adminService.getDashboardStats();
      if (response.success) {
        setDashboardData(response.data);
      } else {
        setError('Failed to load dashboard data');
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setError('Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  };


  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-600 text-lg mb-4">{error}</div>
          <button 
            onClick={loadDashboardData}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-600">No data available</div>
      </div>
    );
  }

  const { stats, recentCourses, recentVideos } = dashboardData;

  const statsCards = [
    {
      name: 'Total Courses',
      value: stats.totalCourses?.toString() || '0',
      change: '+2.5%',
      changeType: 'positive',
      icon: BookOpen,
    },
    {
      name: 'Total Videos',
      value: stats.totalVideos?.toString() || '0',
      change: '+12.3%',
      changeType: 'positive',
      icon: Video,
    },
    {
      name: 'Active Students',
      value: stats.activeStudents?.toString() || '0',
      change: '+8.1%',
      changeType: 'positive',
      icon: Users,
    },
    {
      name: 'Quiz Attempts',
      value: stats.quizAttempts?.toString() || '0',
      change: '+15.2%',
      changeType: 'positive',
      icon: FileQuestion,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome to your admin dashboard</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white rounded-lg shadow p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">{stat.name}</p>
                  <p className="text-xl sm:text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className="p-2 sm:p-3 bg-blue-50 rounded-full flex-shrink-0">
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                </div>
              </div>
              
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Recent Courses */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">Recent Courses</h2>
          </div>
          <div className="p-4 sm:p-6">
            <div className="space-y-4">
              {recentCourses && recentCourses.length > 0 ? (
                recentCourses.map((course) => (
                  <div key={course.id} className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-medium text-gray-900 truncate">{course.title}</h3>
                      <p className="text-xs sm:text-sm text-gray-500">{course.students} students enrolled</p>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      course.status === 'Published' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {course.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500 py-4">
                  <BookOpen className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p>No courses found</p>
                </div>
              )}
            </div>
            <div className="mt-6">
              <button 
                onClick={() => navigate('/admin/courses')}
                className="w-full text-center text-sm font-medium text-blue-600 hover:text-blue-500 transition-colors"
              >
                View All Courses
              </button>
            </div>
          </div>
        </div>

        {/* Recent Videos */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">Recent Videos</h2>
          </div>
          <div className="p-4 sm:p-6">
            <div className="space-y-4">
              {recentVideos && recentVideos.length > 0 ? (
                recentVideos.map((video) => (
                  <div key={video.id} className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-medium text-gray-900 truncate">{video.title}</h3>
                      <p className="text-xs sm:text-sm text-gray-500">{video.course} - {video.chapter}</p>
                    </div>
                    
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500 py-4">
                  <Video className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p>No videos found</p>
                </div>
              )}
            </div>
            {/* <div className="mt-6">
              <button className="w-full text-center text-sm font-medium text-blue-600 hover:text-blue-500">
                View all videos
              </button>
            </div> */}
          </div>
        </div>

      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-4 sm:p-6">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button 
            onClick={() => navigate('/admin/courses')}
            className="flex items-center justify-center px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-md shadow-sm bg-white text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <BookOpen className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2 text-gray-400" />
            <span className="hidden sm:inline">Manage Courses</span>
            <span className="sm:hidden">Courses</span>
          </button>
          <button 
            onClick={() => navigate('/admin/videos')}
            className="flex items-center justify-center px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-md shadow-sm bg-white text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Video className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2 text-gray-400" />
            <span className="hidden sm:inline">Manage Videos</span>
            <span className="sm:hidden">Videos</span>
          </button>
          <button 
            onClick={() => navigate('/admin/quizzes')}
            className="flex items-center justify-center px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-md shadow-sm bg-white text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <FileQuestion className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2 text-gray-400" />
            <span className="hidden sm:inline">Manage Quizzes</span>
            <span className="sm:hidden">Quizzes</span>
          </button>
          <button 
            onClick={() => navigate('/admin/students')}
            className="flex items-center justify-center px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-md shadow-sm bg-white text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Users className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2 text-gray-400" />
            <span className="hidden sm:inline">Manage Students</span>
            <span className="sm:hidden">Students</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
