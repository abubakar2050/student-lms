import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Play, 
  Clock, 
  Calendar, 
  ArrowLeft,
  Video,
  Download,
  CheckCircle,
  XCircle,
  Lock,
  Eye,
  Users,
  FileText,
  X
} from 'lucide-react';
import liveSessionService from '../services/liveSessionService';
import { toast } from 'react-toastify';

const LiveSessionLectures = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lectures, setLectures] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [liveSession, setLiveSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedLecture, setSelectedLecture] = useState(null);
  const [showVideoModal, setShowVideoModal] = useState(false);

  useEffect(() => {
    loadLectures();
  }, [id]);

  const loadLectures = async () => {
    try {
      setLoading(true);
      const userData = JSON.parse(localStorage.getItem('user'));
      if (!userData) {
        navigate('/login');
        return;
      }

      const userId = userData.id || userData._id;
      if (!userId) {
        navigate('/login');
        return;
      }

      const response = await liveSessionService.getLiveSessionLectures(id, userId);
      if (response.success) {
        setLectures(response.data.lectures || []);
        setEnrollment(response.data.enrollment);
        setLiveSession(response.data.liveSession);
      } else {
        setError('Failed to load lectures');
      }
    } catch (error) {
      console.error('Error loading lectures:', error);
      setError('Failed to load lectures');
    } finally {
      setLoading(false);
    }
  };

  const handleWatchLecture = (lecture) => {
    if (!lecture.recordedVideoUrl) {
      toast.error('Recording not available yet');
      return;
    }
    setSelectedLecture(lecture);
    setShowVideoModal(true);
  };

  const handleJoinLive = (lecture) => {
    if (!lecture.liveStreamUrl) {
      toast.error('Live stream not available');
      return;
    }
    // Open live stream in new tab
    window.open(lecture.liveStreamUrl, '_blank');
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getLectureStatus = (lecture) => {
    const now = new Date();
    const lectureDate = new Date(lecture.scheduledDate);
    
    if (lecture.status === 'Completed') {
      return 'completed';
    } else if (lecture.status === 'Live') {
      return 'live';
    } else if (now >= lectureDate) {
      return 'available';
    } else {
      return 'upcoming';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'live': return 'bg-red-100 text-red-800';
      case 'available': return 'bg-blue-100 text-blue-800';
      case 'upcoming': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed': return 'Completed';
      case 'live': return 'Live Now';
      case 'available': return 'Available';
      case 'upcoming': return 'Upcoming';
      default: return 'Unknown';
    }
  };

  const canAccessLecture = (lecture) => {
    if (!enrollment) return false;
    
    // Check if enrollment is approved
    if (enrollment.status !== 'approved') return false;
    
    // Check if student can access this lecture based on enrollment date
    // Student can only access lectures from their enrollment date onwards
    const enrollmentDate = new Date(enrollment.accessStartDate || enrollment.enrollmentDate);
    const lectureDate = new Date(lecture.scheduledDate);
    
    // Set time to start of day for comparison
    enrollmentDate.setHours(0, 0, 0, 0);
    lectureDate.setHours(0, 0, 0, 0);
    
    return lectureDate >= enrollmentDate;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading lectures...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <XCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate(`/live-session/${id}`)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Live Session
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(`/live-session/${id}`)}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Back to Live Session</span>
            </button>
            <div className="text-right">
              <h1 className="text-xl font-semibold text-gray-900">Live Session Lectures</h1>
              {liveSession && (
                <p className="text-sm text-gray-600">{liveSession.title}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Enrollment Info */}
        {enrollment && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-blue-900">Enrollment Information</h3>
                <p className="text-sm text-blue-700">
                  You enrolled on {formatDate(enrollment.enrollmentDate)} and can access lectures from that date onwards.
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  Accessible lectures: {lectures.filter(canAccessLecture).length} of {lectures.length} total
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-blue-700">
                  Progress: {enrollment.progress?.attendedLectures || 0}/{enrollment.progress?.totalLectures || 0} lectures
                </p>
                <p className="text-sm text-blue-700">
                  Attendance: {enrollment.attendancePercentage || 0}%
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Lectures List */}
        {lectures.length === 0 ? (
          <div className="text-center py-12">
            <Video className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">No lectures available</h3>
            <p className="mt-1 text-gray-500">Lectures will appear here as they are scheduled.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {lectures.map((lecture) => {
              const status = getLectureStatus(lecture);
              const canAccess = canAccessLecture(lecture);
              const attendance = enrollment?.attendance?.find(att => att.lecture.toString() === lecture._id.toString());
              
              return (
                <div key={lecture._id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className="text-sm font-medium text-gray-500">Day {lecture.dayNumber}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                          {getStatusText(status)}
                        </span>
                        {!canAccess && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            <Lock className="h-3 w-3 inline mr-1" />
                            Locked
                          </span>
                        )}
                      </div>
                      
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{lecture.title}</h3>
                      
                      {lecture.description && (
                        <p className="text-gray-600 mb-3">{lecture.description}</p>
                      )}
                      
                      <div className="flex items-center space-x-6 text-sm text-gray-500">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          <span>{formatDate(lecture.scheduledDate)}</span>
                        </div>
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          <span>{lecture.duration} minutes</span>
                        </div>
                        {attendance && (
                          <div className="flex items-center">
                            {attendance.attended ? (
                              <CheckCircle className="h-4 w-4 mr-1 text-green-500" />
                            ) : (
                              <XCircle className="h-4 w-4 mr-1 text-red-500" />
                            )}
                            <span className={attendance.attended ? 'text-green-600' : 'text-red-600'}>
                              {attendance.attended ? 'Attended' : 'Not Attended'}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Materials */}
                      {lecture.materials && lecture.materials.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Materials</h4>
                          <div className="flex flex-wrap gap-2">
                            {lecture.materials.map((material, index) => (
                              <a
                                key={index}
                                href={material.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center space-x-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                              >
                                <FileText className="h-4 w-4" />
                                <span className="text-sm">{material.title}</span>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="ml-6 flex flex-col space-y-2">
                      {status === 'live' && lecture.liveStreamUrl && canAccess && (
                        <button
                          onClick={() => handleJoinLive(lecture)}
                          className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                        >
                          <Play className="h-4 w-4" />
                          <span>Join Live</span>
                        </button>
                      )}
                      
                      {status === 'completed' && lecture.recordedVideoUrl && canAccess && (
                        <button
                          onClick={() => handleWatchLecture(lecture)}
                          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          <Video className="h-4 w-4" />
                          <span>Watch Recording</span>
                        </button>
                      )}
                      
                      {status === 'upcoming' && (
                        <div className="text-center">
                          <p className="text-sm text-gray-500">Starts at</p>
                          <p className="text-sm font-medium text-gray-900">
                            {formatTime(lecture.scheduledDate)}
                          </p>
                        </div>
                      )}
                      
                      {!canAccess && (
                        <div className="text-center">
                          <Lock className="h-6 w-6 text-gray-400 mx-auto mb-1" />
                          <p className="text-xs text-gray-500">Not accessible</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Secure Video Modal */}
      {showVideoModal && selectedLecture && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center">
          <div className="relative w-full h-full max-w-7xl max-h-full p-4">
            {/* Close Button */}
            <button
              onClick={() => setShowVideoModal(false)}
              className="absolute top-4 right-4 z-10 bg-red-600 text-white rounded-full p-2 hover:bg-red-700 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
            
            {/* Video Container */}
            <div className="w-full h-full flex items-center justify-center">
              <div className="relative w-full h-full max-w-5xl">
                <video
                  src={selectedLecture.recordedVideoUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                  onSelectStart={(e) => e.preventDefault()}
                  style={{
                    WebkitUserSelect: 'none',
                    MozUserSelect: 'none',
                    msUserSelect: 'none',
                    userSelect: 'none',
                    WebkitTouchCallout: 'none',
                    WebkitTapHighlightColor: 'transparent'
                  }}
                />
                
                {/* Overlay to prevent right-click */}
                <div 
                  className="absolute inset-0 pointer-events-none"
                  onContextMenu={(e) => e.preventDefault()}
                />
              </div>
            </div>
            
            {/* Lecture Info */}
            <div className="absolute bottom-4 left-4 right-4 bg-black bg-opacity-75 text-white p-4 rounded-lg">
              <h3 className="text-lg font-semibold mb-2">{selectedLecture.title}</h3>
              <p className="text-sm text-gray-300">Day {selectedLecture.dayNumber} • {formatDate(selectedLecture.scheduledDate)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveSessionLectures;
