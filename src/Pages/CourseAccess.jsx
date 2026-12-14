import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Play,
  Award,
  ArrowLeft,
  Video,
  FileText,
  BarChart3,
  ChevronDown,
  ChevronRight,
  Lock
} from 'lucide-react';
import courseService from '../services/courseService';
import enrollmentService from '../services/enrollmentService';
import apiService from '../services/api';
import PDFViewerModal from '../Components/PDFViewerModal';

const CourseAccess = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrollmentLoading, setEnrollmentLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [showPDFModal, setShowPDFModal] = useState(false);
  const [selectedPDF, setSelectedPDF] = useState(null);
  const [expandedParts, setExpandedParts] = useState({});
  const [expandedTopics, setExpandedTopics] = useState({});
  const [restrictions, setRestrictions] = useState({
    topics: [],
    parts: [],
    chapters: []
  });

  useEffect(() => {
    const initializeData = async () => {
      await checkEnrollment();
      await Promise.all([
        loadCourseData(),
        fetchRestrictions()
      ]);
    };

    initializeData();
  }, [courseId]);

  const fetchRestrictions = async () => {
    try {
      const response = await apiService.get(`/access-control/my-permissions/${courseId}`);

      if (response.success && response.data) {
        setRestrictions({
          topics: response.data.restrictedTopics || [],
          parts: response.data.restrictedParts || [],
          chapters: response.data.restrictedChapters || []
        });
        console.log('🔒 Access Restrictions:', response.data);
      }
    } catch (error) {
      console.error('Error fetching restrictions:', error);
    }
  };

  const loadCourseData = async () => {
    try {
      setLoading(true);

      // Try to get course with full hierarchy
      try {
        const courseResponse = await courseService.getCourse(courseId);
        if (courseResponse.success) {
          setCourse(courseResponse.data);
        }
      } catch (courseError) {
        console.log('Trying public course endpoint...');
        const publicCourseResponse = await courseService.getPublicCourse(courseId);
        if (publicCourseResponse.success) {
          setCourse(publicCourseResponse.data);
        }
      }

    } catch (error) {
      console.error('Error loading course data:', error);
      setError(`Failed to load course data: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollment = async () => {
    try {
      setEnrollmentLoading(true);
      const userData = JSON.parse(localStorage.getItem('user'));
      setUser(userData);

      if (!userData) {
        setIsEnrolled(false);
        return;
      }

      const response = await enrollmentService.checkEnrollment(courseId);
      setIsEnrolled(response.success && response.data.isEnrolled);
    } catch (error) {
      console.error('Error checking enrollment:', error);
      setIsEnrolled(false);
    } finally {
      setEnrollmentLoading(false);
    }
  };

  const togglePart = (partId) => {
    setExpandedParts(prev => ({
      ...prev,
      [partId]: !prev[partId]
    }));
  };

  const toggleTopic = (topicId) => {
    setExpandedTopics(prev => ({
      ...prev,
      [topicId]: !prev[topicId]
    }));
  };

  const handleVideoClick = (video) => {
    if (!isEnrolled) {
      alert('Please enroll in this course to access videos');
      return;
    }
    navigate(`/video-player/${video._id}`);
  };

  const handleQuizClick = (quiz) => {
    if (!isEnrolled) {
      alert('Please enroll in this course to access quizzes');
      return;
    }
    navigate(`/quiz/${quiz._id}`);
  };

  const handlePDFClick = (pdf) => {
    if (!isEnrolled) {
      alert('Please enroll in this course to access PDFs');
      return;
    }
    setSelectedPDF(pdf);
    setShowPDFModal(true);
  };

  if (loading || enrollmentLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#D5AF72] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading course content...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 px-6 py-2 bg-[#D5AF72] text-white rounded-lg hover:bg-[#c9a366]"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Course not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-gray-600 hover:text-[#D5AF72] mb-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Dashboard
          </button>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{course.title}</h1>
            <p className="text-gray-600 mb-4">{course.description}</p>

            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center text-gray-600">
                <BookOpen className="w-5 h-5 mr-2 text-[#D5AF72]" />
                <span>{course.parts?.length || 0} Parts</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Video className="w-5 h-5 mr-2 text-[#D5AF72]" />
                <span>{course.level}</span>
              </div>
              {!isEnrolled && (
                <div className="ml-auto">
                  <span className="px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-semibold">
                    Not Enrolled
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Course Content - Parts List */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Course Content</h2>
          <p className="text-gray-600 mb-6">Select a part to view its topics and chapters.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {course.parts && course.parts.length > 0 ? (
              course.parts
                .filter(part => !restrictions.parts.map(id => id.toString()).includes(part._id.toString()))
                .map((part, partIndex) => (
                  <button
                    key={part._id}
                    onClick={() => navigate(`/course-access/${courseId}/part/${part._id}`)}
                    className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow text-left h-full flex flex-col"
                  >
                    <div className="p-6 flex-1">
                      <div className="flex items-center justify-between mb-4">
                        <span className="bg-[#D5AF72]/10 text-[#D5AF72] text-xs font-semibold px-2.5 py-0.5 rounded uppercase tracking-wide">
                          Part {partIndex + 1}
                        </span>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>

                      <h3 className="text-xl font-bold text-gray-900 mb-2">
                        {part.title}
                      </h3>

                      {part.description && (
                        <p className="text-sm text-gray-600 line-clamp-3">
                          {part.description}
                        </p>
                      )}
                    </div>

                    <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-4 h-4" />
                          {part.topics?.length || 0} Topics
                        </span>
                      </div>
                    </div>
                  </button>
                ))
            ) : (
              <div className="col-span-full bg-white rounded-xl shadow-md p-8 text-center">
                <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No content available available or content is restricted.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PDF Viewer Modal */}
      {showPDFModal && selectedPDF && (
        <PDFViewerModal
          pdfUrl={selectedPDF.url}
          title={selectedPDF.title}
          onClose={() => {
            setShowPDFModal(false);
            setSelectedPDF(null);
          }}
        />
      )}
    </div>
  );
};

export default CourseAccess;
