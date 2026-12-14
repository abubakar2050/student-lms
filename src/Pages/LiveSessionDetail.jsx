import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Play,
  Users,
  Clock,
  Calendar,
  ArrowLeft,
  Video,
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  CreditCard
} from 'lucide-react';
import liveSessionService from '../services/liveSessionService';
import { toast } from 'react-toastify';
import PaymentModal from '../Components/PaymentModal';

const LiveSessionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [liveSession, setLiveSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrolling, setEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrollmentStatus, setEnrollmentStatus] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    loadLiveSession();
    checkEnrollmentStatus();
  }, [id]);

  const loadLiveSession = async () => {
    try {
      setLoading(true);
      const response = await liveSessionService.getLiveSession(id);
      if (response.success) {
        setLiveSession(response.data);
      } else {
        setError('Failed to load live session details');
      }
    } catch (error) {
      console.error('Error loading live session:', error);
      setError('Failed to load live session details');
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollmentStatus = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      if (!userData) return;

      const userId = userData.id || userData._id;
      if (!userId) return;

      const response = await liveSessionService.getMyEnrollments(userId);
      if (response.success) {
        const enrollment = response.data.find(
          enrollment => enrollment.liveSession._id === id
        );
        setIsEnrolled(!!enrollment);
        setEnrollmentStatus(enrollment?.status || null);
      }
    } catch (error) {
      console.error('Error checking enrollment status:', error);
    }
  };

  const handleEnroll = () => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData) {
      toast.error('Please login to enroll');
      navigate('/login');
      return;
    }
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = (data) => {
    setShowPaymentModal(false);
    setIsEnrolled(true);
    setEnrollmentStatus('approved');
    toast.success('Payment successful! You are now enrolled in this live session.');
    checkEnrollmentStatus();
  };

  const handleViewLectures = () => {
    navigate(`/live-session/${id}/lectures`);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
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
      case 'Upcoming': return 'bg-blue-100 text-blue-700';
      case 'Ongoing': return 'bg-green-100 text-green-700';
      case 'Completed': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getEnrollmentButton = () => {
    if (isEnrolled) {
      return (
        <button
          onClick={handleViewLectures}
          className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2"
        >
          <Video className="w-5 h-5" />
          View Lectures
        </button>
      );
    }

    const canEnroll = liveSession.isEnrollmentOpen && !isEnrolled;

    if (!canEnroll) {
      return (
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 text-gray-500 mb-2">
            <XCircle className="w-5 h-5" />
            <span className="font-medium">Enrollment Closed</span>
          </div>
          <p className="text-sm text-gray-600">
            {getCurrentStatus() === 'Completed'
              ? 'This session has ended'
              : liveSession.totalEnrolledStudents >= liveSession.maxStudents
                ? 'Session is at full capacity'
                : 'Enrollment not available'
            }
          </p>
        </div>
      );
    }

    return (
      <button
        onClick={handleEnroll}
        disabled={enrolling}
        className="w-full bg-gradient-to-r from-orange-300 to-[#D5AF72] text-[#0C2340] px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        <CreditCard className="w-5 h-5" />
        {enrolling ? 'Processing...' : `Enroll - £${liveSession.price}`}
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

  if (error || !liveSession) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto h-16 w-16 text-red-500 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error || 'Live session not found'}</p>
          <button
            onClick={() => navigate('/live-sessions')}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700"
          >
            Back to Live Sessions
          </button>
        </div>
      </div>
    );
  }

  const currentStatus = getCurrentStatus();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0C2340] to-[#2a4a6c] text-white py-8">
        <div className="max-w-6xl mx-auto px-4">
          <button
            onClick={() => navigate('/live-sessions')}
            className="flex items-center gap-2 text-white/80 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <div className="flex items-start gap-2 mb-3">
            <span className={`px-3 py-1 rounded-full text-sm font-bold ${getStatusColor(currentStatus)}`}>
              {currentStatus}
            </span>
            <span className="bg-white/10 text-white px-3 py-1 rounded-full text-sm">
              {liveSession.category}
            </span>
          </div>

          <h1 className="text-3xl font-bold mb-3">{liveSession.title}</h1>
          <p className="text-white/80 mb-4">{liveSession.description}</p>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span>{liveSession.instructor}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(liveSession.startDate)} - {formatDate(liveSession.endDate)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>{liveSession.duration} days</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>{liveSession.totalEnrolledStudents || 0}/{liveSession.maxStudents}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left - Session Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Thumbnail */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <img
                src={liveSession.thumbnail || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=400&fit=crop"}
                alt={liveSession.title}
                className="w-full h-64 object-cover"
              />
            </div>

            {/* Session Details */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold mb-4">Session Details</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600 mb-1">Start Date</p>
                  <p className="font-semibold">{formatDate(liveSession.startDate)}</p>
                </div>
                <div>
                  <p className="text-gray-600 mb-1">End Date</p>
                  <p className="font-semibold">{formatDate(liveSession.endDate)}</p>
                </div>
                <div>
                  <p className="text-gray-600 mb-1">Duration</p>
                  <p className="font-semibold">{liveSession.duration} days</p>
                </div>
                <div>
                  <p className="text-gray-600 mb-1">Max Students</p>
                  <p className="font-semibold">{liveSession.maxStudents}</p>
                </div>
              </div>
            </div>

            {/* Schedule */}
            {liveSession.schedule && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-xl font-bold mb-4">Schedule</h2>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-gray-600 mb-1">Time</p>
                    <p className="font-semibold">{liveSession.schedule.time} ({liveSession.schedule.timezone})</p>
                  </div>
                  {liveSession.schedule.days && liveSession.schedule.days.length > 0 && (
                    <div>
                      <p className="text-gray-600 mb-1">Days</p>
                      <p className="font-semibold">{liveSession.schedule.days.join(', ')}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* What You'll Learn */}
            {liveSession.whatYouWillLearn && liveSession.whatYouWillLearn.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-xl font-bold mb-4">What You'll Learn</h2>
                <ul className="space-y-2">
                  {liveSession.whatYouWillLearn.map((item, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Requirements */}
            {liveSession.requirements && liveSession.requirements.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-xl font-bold mb-4">Requirements</h2>
                <ul className="space-y-2">
                  {liveSession.requirements.map((requirement, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{requirement}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right - Sidebar */}
          <div className="space-y-6">
            {/* Purchase Card */}
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-6">
              <div className="mb-4">
                <span className="text-3xl font-bold text-gray-900">£{liveSession.price}</span>
                <p className="text-gray-600 text-sm mt-1">One-time payment</p>
              </div>

              {getEnrollmentButton()}

              {/* Enrollment Info */}
              {!isEnrolled && liveSession.isEnrollmentOpen && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-blue-800 font-medium mb-1">Flexible Enrollment</p>
                      <p className="text-xs text-blue-700">
                        Enroll anytime. Access all lectures from your enrollment date onwards.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {isEnrolled && (
                <div className="mt-4 flex items-center justify-center gap-2 text-green-600">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">Enrolled</span>
                </div>
              )}
            </div>

            {/* Session Info */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-bold mb-4">Session Info</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Instructor</span>
                  <span className="font-medium">{liveSession.instructor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Level</span>
                  <span className="font-medium">{liveSession.level}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Category</span>
                  <span className="font-medium">{liveSession.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Enrolled</span>
                  <span className="font-medium">
                    {liveSession.totalEnrolledStudents || 0}/{liveSession.maxStudents}
                  </span>
                </div>
              </div>

              {/* Tags */}
              {liveSession.tags && liveSession.tags.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <h4 className="text-sm font-medium mb-2">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {liveSession.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        course={liveSession}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
};

export default LiveSessionDetail;
