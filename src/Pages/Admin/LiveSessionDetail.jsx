import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Edit, 
  Plus, 
  Play, 
  Users, 
  Calendar, 
  Clock, 
  PoundSterling,
  Upload,
  Eye,
  BarChart3,
  FileText,
  Video,
  Download,
  Settings,
  CheckCircle,
  X
} from 'lucide-react';
import liveSessionService from '../../services/liveSessionService';
import { toast } from 'react-toastify';
import VideoUploadModal from '../../Components/VideoUploadModal';

const LiveSessionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [liveSession, setLiveSession] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedLecture, setSelectedLecture] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    loadLiveSessionData();
  }, [id]);

  const loadLiveSessionData = async () => {
    try {
      setLoading(true);
      const [sessionResponse, enrollmentsResponse, analyticsResponse] = await Promise.all([
        liveSessionService.admin.getLiveSession(id),
        liveSessionService.admin.getEnrollments(id),
        liveSessionService.admin.getAnalytics(id)
      ]);

      if (sessionResponse.success) {
        setLiveSession(sessionResponse.data);
      }
      if (enrollmentsResponse.success) {
        setEnrollments(enrollmentsResponse.data);
      }
      if (analyticsResponse.success) {
        setAnalytics(analyticsResponse.data);
      }
    } catch (error) {
      console.error('Error loading live session data:', error);
      toast.error('Failed to load live session data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLecture = () => {
    navigate(`/admin/live-sessions/${id}/lectures/create`);
  };

  const handleUploadRecording = (lecture) => {
    setSelectedLecture(lecture);
    setShowUploadModal(true);
  };

  const handleUploadSuccess = () => {
    // Reload the live session data to show updated recording
    loadLiveSessionData();
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      setUpdatingStatus(true);
      const response = await liveSessionService.admin.updateStatus(id, newStatus);
      
      if (response.success) {
        toast.success(`Live session status updated to ${newStatus}`);
        setLiveSession(response.data);
        setShowStatusModal(false);
      } else {
        toast.error(response.message || 'Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleEditSession = () => {
    navigate(`/admin/live-sessions/edit/${id}`);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (time) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getCurrentStatus = () => {
    if (!liveSession) return 'Unknown';
    const now = new Date();
    if (now < new Date(liveSession.startDate)) {
      return 'Upcoming';
    } else if (now >= new Date(liveSession.startDate) && now <= new Date(liveSession.endDate)) {
      return 'Ongoing';
    } else {
      return 'Completed';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Upcoming': return 'bg-blue-100 text-blue-800';
      case 'Ongoing': return 'bg-green-100 text-green-800';
      case 'Completed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading live session details...</div>
      </div>
    );
  }

  if (!liveSession) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Live Session Not Found</h2>
        <button
          onClick={() => navigate('/admin/live-sessions')}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Back to Live Sessions
        </button>
      </div>
    );
  }

  const currentStatus = getCurrentStatus();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/admin/live-sessions')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Live Sessions</span>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{liveSession.title}</h1>
            <p className="text-gray-600">Live Session Management</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          
          {liveSession && (
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              liveSession.status === 'Published' ? 'bg-green-100 text-green-800' :
              liveSession.status === 'Draft' ? 'bg-gray-100 text-gray-800' :
              liveSession.status === 'Ongoing' ? 'bg-blue-100 text-blue-800' :
              liveSession.status === 'Completed' ? 'bg-purple-100 text-purple-800' :
              'bg-red-100 text-red-800'
            }`}>
              {liveSession.status}
            </span>
          )}
          <button
            onClick={() => setShowStatusModal(true)}
            className="bg-gray-600 text-white px-3 py-1 rounded-lg hover:bg-gray-700 flex items-center space-x-1 text-sm"
            title="Change Status"
          >
            <Settings className="h-3 w-3" />
            <span>Status</span>
          </button>
          <button
            onClick={handleEditSession}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <Edit className="h-4 w-4" />
            <span>Edit</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: Eye },
            { id: 'lectures', label: 'Lectures', icon: Video },
            { id: 'enrollments', label: 'Enrollments', icon: Users },
            // { id: 'analytics', label: 'Analytics', icon: BarChart3 }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Session Details */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Session Details</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Instructor</label>
                    <p className="text-gray-900">{liveSession.instructor}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Category</label>
                    <p className="text-gray-900">{liveSession.category}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Level</label>
                    <p className="text-gray-900">{liveSession.level}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Price</label>
                    <p className="text-gray-900">${liveSession.price}</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Description</label>
                  <p className="text-gray-900 mt-1">{liveSession.description}</p>
                </div>
              </div>
            </div>

            {/* Schedule */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Schedule</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Start Date</label>
                  <p className="text-gray-900">{formatDate(liveSession.startDate)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">End Date</label>
                  <p className="text-gray-900">{formatDate(liveSession.endDate)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Duration</label>
                  <p className="text-gray-900">{liveSession.duration} days</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Session Time</label>
                  <p className="text-gray-900">
                    {liveSession.schedule?.time} ({liveSession.schedule?.timezone})
                  </p>
                </div>
                {liveSession.schedule?.days && liveSession.schedule.days.length > 0 && (
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium text-gray-500">Days</label>
                    <p className="text-gray-900">{liveSession.schedule.days.join(', ')}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Requirements & Learning Outcomes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {liveSession.requirements && liveSession.requirements.length > 0 && (
                <div className="bg-white p-6 rounded-lg shadow">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Requirements</h2>
                  <ul className="space-y-2">
                    {liveSession.requirements.map((requirement, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-gray-500 mr-2">•</span>
                        <span className="text-gray-700">{requirement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {liveSession.whatYouWillLearn && liveSession.whatYouWillLearn.length > 0 && (
                <div className="bg-white p-6 rounded-lg shadow">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">What You'll Learn</h2>
                  <ul className="space-y-2">
                    {liveSession.whatYouWillLearn.map((learning, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-green-500 mr-2">✓</span>
                        <span className="text-gray-700">{learning}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
         
        </div>
      )}

      {activeTab === 'lectures' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">Lectures</h2>
            <button
              onClick={handleCreateLecture}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Add Lecture</span>
            </button>
          </div>

          {liveSession.lectures && liveSession.lectures.length > 0 ? (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Lecture
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Duration
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                     
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {liveSession.lectures.map((lecture) => (
                      <tr key={lecture._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              Day {lecture.dayNumber}: {lecture.title}
                            </div>
                            {lecture.description && (
                              <div className="text-sm text-gray-500">{lecture.description}</div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(lecture.scheduledDate)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {lecture.duration} minutes
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              lecture.status === 'Completed' ? 'bg-green-100 text-green-800' :
                              lecture.status === 'Live' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {lecture.status}
                            </span>
                            {lecture.recordedVideoUrl && (
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 flex items-center space-x-1">
                                <Video className="h-3 w-3" />
                                <span>Recorded</span>
                              </span>
                            )}
                          </div>
                        </td>
                        
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => navigate(`/admin/live-sessions/${id}/lectures/${lecture._id}`)}
                              className="text-blue-600 hover:text-blue-900"
                              title="View Details"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            {/* <button
                              onClick={() => navigate(`/admin/live-sessions/${id}/lectures/${lecture._id}/edit`)}
                              className="text-indigo-600 hover:text-indigo-900"
                              title="Edit Lecture"
                            >
                              <Edit className="h-4 w-4" />
                            </button> */}
                            <button
                              onClick={() => handleUploadRecording(lecture)}
                              className="text-green-600 hover:text-green-900"
                              title="Upload Recording"
                            >
                              <Upload className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Video className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">No lectures yet</h3>
              <p className="mt-1 text-gray-500">Create your first lecture to get started.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'enrollments' && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900">Enrollments</h2>
          
          {enrollments.length > 0 ? (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Student
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Enrollment Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Payment Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Progress
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Attendance
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {enrollments.map((enrollment) => (
                      <tr key={enrollment._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {enrollment.student.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {enrollment.student.email}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(enrollment.enrollmentDate)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            enrollment.paymentStatus === 'completed' ? 'bg-green-100 text-green-800' :
                            enrollment.paymentStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {enrollment.paymentStatus}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {enrollment.completionPercentage}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {enrollment.attendancePercentage}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">No enrollments yet</h3>
              <p className="mt-1 text-gray-500">Students will appear here once they enroll.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'analytics' && analytics && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900">Analytics</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Enrolled</p>
                  <p className="text-2xl font-semibold text-gray-900">{analytics.totalEnrolled}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <Video className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Lectures</p>
                  <p className="text-2xl font-semibold text-gray-900">{analytics.totalLectures}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <BarChart3 className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Avg Attendance</p>
                  <p className="text-2xl font-semibold text-gray-900">{analytics.averageAttendance}%</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <PoundSterling className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Revenue</p>
                  <p className="text-2xl font-semibold text-gray-900">${analytics.totalRevenue}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Attendance by Lecture */}
          {analytics.attendanceByLecture && analytics.attendanceByLecture.length > 0 && (
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Attendance by Lecture</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Lecture
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Attendance
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {analytics.attendanceByLecture.map((lecture, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          Day {lecture.dayNumber}: {lecture.title}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(lecture.scheduledDate)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {lecture.attendanceCount} students
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Status Update Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Update Live Session Status</h3>
              <button
                onClick={() => setShowStatusModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-sm text-gray-600 mb-4">
                Current status: <span className="font-medium">{liveSession?.status}</span>
              </p>
              
              <div className="space-y-2">
                {['Draft', 'Published', 'Ongoing', 'Completed', 'Cancelled'].map((status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusUpdate(status)}
                    disabled={updatingStatus || status === liveSession?.status}
                    className={`w-full text-left px-4 py-3 rounded-lg border transition-colors ${
                      status === liveSession?.status
                        ? 'bg-blue-50 border-blue-200 text-blue-800'
                        : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                    } ${updatingStatus ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{status}</span>
                      {status === liveSession?.status && (
                        <CheckCircle className="h-5 w-5 text-blue-600" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 mt-6 border-t">
              <button
                onClick={() => setShowStatusModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                disabled={updatingStatus}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Video Upload Modal */}
      <VideoUploadModal
        isOpen={showUploadModal}
        onClose={() => {
          setShowUploadModal(false);
          setSelectedLecture(null);
        }}
        liveSessionId={id}
        lectureId={selectedLecture?._id}
        onUploadSuccess={handleUploadSuccess}
      />
    </div>
  );
};

export default LiveSessionDetail;
