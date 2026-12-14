import React, { useState, useEffect } from 'react';
import { Search, Users, Mail, Calendar, MoreVertical, Eye, Ban, CheckCircle, AlertCircle, RefreshCw, BarChart3, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import adminService from '../../services/adminService';
import authService from '../../services/auth';

const StudentManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    suspended: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [processingStudent, setProcessingStudent] = useState(null);
  const [impersonatingStudent, setImpersonatingStudent] = useState(null);

  useEffect(() => {
    loadStudents();
    loadStats();
  }, [currentPage, searchTerm, statusFilter]);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(searchTerm && { search: searchTerm })
      };

      const response = await adminService.getStudents(params);
      if (response.success) {
        setStudents(response.data.students);
        setPagination(response.data.pagination);
      } else {
        setError('Failed to load students');
      }
    } catch (error) {
      console.error('Error loading students:', error);
      setError('Error loading students');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await adminService.getStudentStats();
      if (response.success) {
        setStats({
          total: response.data.totalStudents,
          active: response.data.activeStudents,
          inactive: response.data.inactiveStudents,
          suspended: response.data.suspendedStudents
        });
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleToggleStudentStatus = async (studentId) => {
    try {
      setProcessingStudent(studentId);
      const response = await adminService.toggleStudentStatus(studentId);
      if (response.success) {
        // Reload students and stats
        await loadStudents();
        await loadStats();
        
        // Show success toast
        const student = students.find(s => s._id === studentId);
        const newStatus = response.data.isActive ? 'activated' : 'deactivated';
        toast.success(`${student?.name || 'Student'} has been ${newStatus} successfully!`);
      }
    } catch (error) {
      console.error('Error toggling student status:', error);
      toast.error('Failed to update student status. Please try again.');
    } finally {
      setProcessingStudent(null);
    }
  };

  const handleStatusChange = async (studentId, newStatus) => {
    try {
      const isActive = newStatus === 'Active';
      await adminService.updateUserStatus(studentId, isActive);
      
      // Update local state
      setStudents(students.map(student => 
        student._id === studentId 
          ? { ...student, isActive }
          : student
      ));
      
      // Reload stats
      loadStats();
    } catch (error) {
      console.error('Error updating student status:', error);
      setError('Failed to update student status');
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to first page when searching
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1); // Reset to first page when filtering
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleLoginAsUser = async (studentId) => {
    if (!window.confirm('Are you sure you want to login as this user? You will be switched to their account.')) {
      return;
    }

    try {
      setImpersonatingStudent(studentId);
      const response = await adminService.impersonateUser(studentId);
      
      if (response.success) {
        // Store original admin info for switching back
        localStorage.setItem('originalAdminToken', localStorage.getItem('adminToken'));
        localStorage.setItem('originalAdminInfo', JSON.stringify(response.adminInfo));
        localStorage.setItem('isImpersonating', 'true');
        
        // Switch to user session
        localStorage.setItem('userToken', response.token);
        localStorage.setItem('adminToken', ''); // Clear admin token
        localStorage.setItem('isAdmin', 'false');
        localStorage.setItem('user', JSON.stringify(response.user));
        
        toast.success(`Now logged in as ${response.user.name}`);
        
        // Navigate to user dashboard
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 1000);
      }
    } catch (error) {
      console.error('Error logging in as user:', error);
      toast.error(error.response?.data?.message || 'Failed to login as user');
    } finally {
      setImpersonatingStudent(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return formatDate(dateString);
  };

  const getStatusColor = (isActive) => {
    return isActive ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800';
  };

  const getStatusText = (isActive) => {
    return isActive ? 'Active' : 'Inactive';
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const calculateStudentProgress = (student) => {
    // Use chapter progress data from backend
    if (student.chapterProgress) {
      return student.chapterProgress.progressPercentage;
    }
    
    // Fallback to old calculation if chapter progress not available
    const enrolledCourses = student.enrolledCourses || [];
    if (enrolledCourses.length === 0) return 0;
    
    const totalProgress = enrolledCourses.reduce((sum, enrollment) => {
      return sum + (enrollment.progress || 0);
    }, 0);
    
    return Math.round(totalProgress / enrolledCourses.length);
  };

  if (loading && students.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error && students.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <div className="text-red-600 text-lg mb-4">{error}</div>
          <button 
            onClick={() => {
              setError(null);
              loadStudents();
              loadStats();
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center mx-auto"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Student Management</h1>
        <p className="text-gray-600">Manage and monitor student accounts</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <div className="bg-white rounded-lg shadow p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 sm:p-3 bg-blue-50 rounded-full flex-shrink-0">
              <Users className="h-4 w-4 sm:h-6 sm:w-6 text-blue-600" />
            </div>
            <div className="ml-3 sm:ml-4 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Total Students</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 sm:p-3 bg-green-50 rounded-full flex-shrink-0">
              <CheckCircle className="h-4 w-4 sm:h-6 sm:w-6 text-green-600" />
            </div>
            <div className="ml-3 sm:ml-4 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Active Students</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900">{stats.active}</p>
            </div>
          </div>
        </div>

        {/* <div className="bg-white rounded-lg shadow p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 sm:p-3 bg-yellow-50 rounded-full flex-shrink-0">
              <Calendar className="h-4 w-4 sm:h-6 sm:w-6 text-yellow-600" />
            </div>
            <div className="ml-3 sm:ml-4 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Inactive Students</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900">{stats.inactive}</p>
            </div>
          </div>
        </div> */}

        {/* <div className="bg-white rounded-lg shadow p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 sm:p-3 bg-red-50 rounded-full flex-shrink-0">
              <Ban className="h-4 w-4 sm:h-6 sm:w-6 text-red-600" />
            </div>
            <div className="ml-3 sm:ml-4 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Suspended</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900">{stats.suspended}</p>
            </div>
          </div>
        </div> */}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0 sm:space-x-4">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 sm:h-5 sm:w-5" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={handleSearch}
              className="pl-8 sm:pl-10 pr-4 py-2 w-full text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          {/* <select
            value={statusFilter}
            onChange={handleStatusFilterChange}
            className="px-3 sm:px-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select> */}
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Courses
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
                {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Active
                </th> */}
                {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th> */}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {students.map((student) => (
                <tr key={student._id} className="hover:bg-gray-50">
                  <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs sm:text-sm font-medium text-gray-700">
                          {student.name ? student.name.split(' ').map(n => n[0]).join('') : 'U'}
                        </span>
                      </div>
                      <div className="ml-3 sm:ml-4 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">{student.name || 'Unknown'}</div>
                        <div className="text-xs sm:text-sm text-gray-500 flex items-center">
                          <Mail className="h-3 w-3 sm:h-4 sm:w-4 mr-1 flex-shrink-0" />
                          <span className="truncate">{student.email}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(student.isActive)}`}>
                      {getStatusText(student.isActive)}
                    </span>
                  </td>
                  <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-xs sm:text-sm text-gray-900">
                    <div>
                      <div className="hidden sm:block">Enrolled: {student.enrolledCourses?.length || 0}</div>
                      <div className="sm:hidden">{student.enrolledCourses?.length || 0}</div>
                       
                    </div>
                  </td>
                  
                  {/* <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500">
                    <span className="hidden sm:inline">{formatTimeAgo(student.createdAt)}</span>
                    <span className="sm:hidden">{formatDate(student.createdAt)}</span>
                  </td> */}
                  <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-1 sm:space-x-2">
                      <button 
                        onClick={() => navigate(`/admin/student-progress/${student._id}`)}
                        className="p-1 rounded text-blue-600 hover:text-blue-900 hover:bg-blue-50 transition-colors"
                        title="View Progress"
                      >
                        <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4" />
                      </button>
                      <button 
                        onClick={() => handleLoginAsUser(student._id)}
                        disabled={impersonatingStudent === student._id}
                        className={`p-1 rounded text-purple-600 hover:text-purple-900 hover:bg-purple-50 transition-colors ${
                          impersonatingStudent === student._id ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                        title="Login as this user"
                      >
                        {impersonatingStudent === student._id ? (
                          <RefreshCw className="h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                        ) : (
                          <LogIn className="h-3 w-3 sm:h-4 sm:w-4" />
                        )}
                      </button>
                      <button 
                        onClick={() => handleToggleStudentStatus(student._id)}
                        disabled={processingStudent === student._id}
                        className={`p-1 rounded transition-colors ${
                          student.isActive 
                            ? 'text-yellow-600 hover:text-yellow-900 hover:bg-yellow-50' 
                            : 'text-green-600 hover:text-green-900 hover:bg-green-50'
                        } ${processingStudent === student._id ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title={student.isActive ? 'Deactivate' : 'Activate'}
                      >
                        {processingStudent === student._id ? (
                          <RefreshCw className="h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                        ) : (
                          student.isActive ? <Ban className="h-3 w-3 sm:h-4 sm:w-4" /> : <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                        )}
                      </button>
                   
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {students.length === 0 && !loading && (
          <div className="text-center py-8">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-2 text-gray-500">No students found</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 rounded-lg shadow">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === pagination.pages}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing{' '}
                <span className="font-medium">{(currentPage - 1) * 10 + 1}</span>
                {' '}to{' '}
                <span className="font-medium">
                  {Math.min(currentPage * 10, pagination.total)}
                </span>
                {' '}of{' '}
                <span className="font-medium">{pagination.total}</span>
                {' '}results
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                  const page = i + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        currentPage === page
                          ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                          : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === pagination.pages}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentManagement;
