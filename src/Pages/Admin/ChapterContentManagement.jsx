import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Video, FileQuestion, FileText, Plus, Search, AlertCircle, X, Play, Eye, Trash2, Edit } from 'lucide-react';
import { toast } from 'react-toastify';
import chapterService from '../../services/chapterService';
import courseService from '../../services/courseService';
import videoService from '../../services/videoService';
import quizService from '../../services/quizService';
import pdfUploadService from '../../services/pdfUploadService';
import PDFUploadModal from '../../Components/PDFUploadModal';
import CourseVideoUploadModal from '../../Components/CourseVideoUploadModal';

const ChapterContentManagement = () => {
  const { chapterId } = useParams();
  const navigate = useNavigate();

  const [chapter, setChapter] = useState(null);
  const [course, setCourse] = useState(null);
  const [videos, setVideos] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('videos');
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showPDFModal, setShowPDFModal] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [deletingPDF, setDeletingPDF] = useState(null);

  useEffect(() => {
    loadChapterData();
  }, [chapterId]);

  const loadChapterData = async () => {
    try {
      setLoading(true);
      setError('');

      // Load chapter details (using admin method)
      const chapterResponse = await chapterService.getChapterAdmin(chapterId);
      if (chapterResponse.success) {
        setChapter(chapterResponse.data);

        // Load course details using admin method
        try {
          const courseResponse = await courseService.getCourseAdmin(chapterResponse.data.course._id || chapterResponse.data.course);
          if (courseResponse.success) {
            setCourse(courseResponse.data);
          }
        } catch (courseError) {
          console.error('Failed to load course details:', courseError);
          // Continue without course details - chapter data is more important
        }

        // Videos are already populated in the chapter response
        if (chapterResponse.data.videos) {
          setVideos(Array.isArray(chapterResponse.data.videos) ? chapterResponse.data.videos : []);
        }

        // Load quizzes directly by chapter ID to ensure we get all quizzes
        try {
          const quizzesResponse = await quizService.getQuizzesByChapter(chapterId);
          if (quizzesResponse.success) {
            setQuizzes(Array.isArray(quizzesResponse.data) ? quizzesResponse.data : []);
          }
        } catch (quizError) {
          console.error('Failed to load quizzes:', quizError);
          // Fall back to populated quizzes from chapter
          if (chapterResponse.data.quizzes) {
            setQuizzes(Array.isArray(chapterResponse.data.quizzes) ? chapterResponse.data.quizzes : []);
          }
        }
      } else {
        throw new Error(chapterResponse.message || 'Failed to load chapter');
      }

    } catch (error) {
      console.error('Error loading chapter data:', error);
      setError('Failed to load chapter data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVideoUploadSuccess = () => {
    loadChapterData();
    setShowVideoModal(false);
  };

  const handlePDFUploadSuccess = () => {
    loadChapterData();
    setShowPDFModal(false);
  };

  const handleDeleteVideo = async (videoId, videoTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${videoTitle}"?`)) {
      return;
    }

    try {
      await videoService.deleteVideo(videoId);
      toast.success('Video deleted successfully');
      loadChapterData();
    } catch (error) {
      console.error('Error deleting video:', error);
      toast.error('Failed to delete video');
    }
  };

  const handleDeleteQuiz = async (quizId, quizTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${quizTitle}"?`)) {
      return;
    }

    try {
      await quizService.deleteQuiz(quizId);
      toast.success('Quiz deleted successfully');
      loadChapterData();
    } catch (error) {
      console.error('Error deleting quiz:', error);
      toast.error('Failed to delete quiz');
    }
  };

  const handleDeletePDF = async (pdfId, pdfTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${pdfTitle}"?`)) {
      return;
    }

    console.log('handleDeletePDF called for:', pdfId);
    if (!window.confirm(`Are you sure you want to delete "${pdfTitle}"?`)) {
      return;
    }

    try {
      console.log('Attempting to delete PDF...');
      setDeletingPDF(pdfId);

      const token = localStorage.getItem('adminToken');
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

      console.log(`Deleting from: ${API_URL}/chapters/${chapterId}/pdfs/${pdfId}`);

      const response = await fetch(`${API_URL}/chapters/${chapterId}/pdfs/${pdfId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Delete response status:', response.status);

      if (response.ok) {
        toast.success('PDF deleted successfully');
        loadChapterData();
      } else {
        const errData = await response.json();
        console.error('Delete failed:', errData);
        throw new Error(errData.message || 'Failed to delete PDF');
      }
    } catch (error) {
      console.error('Error deleting PDF:', error);
      toast.error('Failed to delete PDF');
    } finally {
      setDeletingPDF(null);
    }
  };

  const handleViewPDF = (pdfUrl) => {
    try {
      window.open(pdfUrl, '_blank');
    } catch (error) {
      console.error('Error viewing PDF:', error);
      toast.error('Failed to open PDF');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading chapter content...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">{error}</div>
          <button onClick={() => navigate('/admin/chapters')} className="text-blue-500 underline">Back to Chapters</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/admin/chapters')}
                className="mr-4 text-gray-500 hover:text-gray-700"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Manage Chapter Content</h1>
                <p className="text-sm text-gray-500 mt-1">{course?.title}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowVideoModal(true)}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Video
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Chapter Info */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{chapter?.title}</h2>
              <p className="text-gray-600 mb-4">{chapter?.description}</p>
              <div className="flex items-center space-x-6 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <Video className="h-4 w-4" />
                  <span>{videos.length} videos</span>
                </div>
                <div className="flex items-center space-x-1">
                  <FileQuestion className="h-4 w-4" />
                  <span>{quizzes.length} quizzes</span>
                </div>
                <div className="flex items-center space-x-1">
                  <FileText className="h-4 w-4" />
                  <span>{chapter?.pdfFiles?.length || 0} PDFs</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('videos')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'videos'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                <div className="flex items-center space-x-2">
                  <Video className="h-4 w-4" />
                  <span>Videos ({videos.length})</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('quizzes')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'quizzes'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                <div className="flex items-center space-x-2">
                  <FileQuestion className="h-4 w-4" />
                  <span>Quizzes ({quizzes.length})</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('pdfs')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'pdfs'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                <div className="flex items-center space-x-2">
                  <FileText className="h-4 w-4" />
                  <span>PDFs ({chapter?.pdfFiles?.length || 0})</span>
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow-sm">
          {/* Videos Tab */}
          {activeTab === 'videos' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Chapter Videos</h3>

              </div>

              {videos.length === 0 ? (
                <div className="text-center py-8">
                  <Video className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No videos yet</h3>
                  <p className="mt-1 text-sm text-gray-500">Add videos to this chapter</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {videos.map((video, index) => (
                    <div key={video._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between">
                        <div className="flex items-start space-x-3 flex-1">
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                              <Video className="w-5 h-5 text-blue-600" />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-gray-900 truncate">{video.title}</h4>

                          </div>
                        </div>
                        <div className="flex items-center space-x-2 ml-4">
                          <button
                            onClick={() => window.open(video.videoUrl || video.cloudinaryUrl, '_blank')}
                            className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                            title="View Video"
                          >
                            <Play className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteVideo(video._id, video.title)}
                            className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                            title="Delete Video"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Quizzes Tab */}
          {activeTab === 'quizzes' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Chapter Quizzes</h3>
                <button
                  onClick={() => navigate(`/admin/quizzes/create?chapter=${chapterId}`)}
                  className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Quiz
                </button>
              </div>

              {quizzes.length === 0 ? (
                <div className="text-center py-8">
                  <FileQuestion className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No quizzes yet</h3>
                  <p className="mt-1 text-sm text-gray-500">Add quizzes to this chapter</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {quizzes.map((quiz) => (
                    <div key={quiz._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between">
                        <div className="flex items-start space-x-3 flex-1">
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                              <FileQuestion className="w-5 h-5 text-green-600" />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-gray-900 truncate">{quiz.title}</h4>
                            <p className="text-xs text-gray-500 mt-1">{quiz.questions?.length || 0} questions • {quiz.timeLimit} min</p>
                            <p className="text-xs text-gray-400 mt-1">Passing: {quiz.passingScore}%</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 ml-4">
                          <button
                            onClick={() => navigate(`/admin/quizzes?chapter=${chapterId}`)} // Or implement detailed view/edit
                            className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                            title="Edit/View Quiz"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteQuiz(quiz._id, quiz.title)}
                            className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                            title="Delete Quiz"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PDFs Tab */}
          {activeTab === 'pdfs' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Chapter Materials</h3>
                <button
                  onClick={() => setShowPDFModal(true)}
                  className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add PDF
                </button>
              </div>

              {!chapter?.pdfFiles || chapter.pdfFiles.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No PDFs yet</h3>
                  <p className="mt-1 text-sm text-gray-500">Add PDF materials to this chapter</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {chapter.pdfFiles.map((pdf) => (
                    <div key={pdf._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between">
                        <div className="flex items-start space-x-3 flex-1">
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                              <FileText className="w-5 h-5 text-red-600" />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-gray-900 truncate">{pdf.title}</h4>
                            <p className="text-xs text-gray-500 mt-1">{pdf.fileName} • {formatFileSize(pdf.fileSize)}</p>
                            <p className="text-xs text-gray-400 mt-1">Uploaded {formatDate(pdf.uploadedAt)}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 ml-4">
                          <button
                            onClick={() => handleViewPDF(pdf.url)}
                            className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                            title="View PDF"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeletePDF(pdf._id, pdf.title)}
                            disabled={deletingPDF === pdf._id}
                            className={`p-2 text-gray-400 hover:text-red-600 transition-colors ${deletingPDF === pdf._id ? 'opacity-50' : ''}`}
                            title="Delete PDF"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Video Upload Modal */}
      {showVideoModal && (
        <CourseVideoUploadModal
          isOpen={showVideoModal}
          onClose={() => setShowVideoModal(false)}
          courseId={course?._id}
          chapterId={chapterId}
          onUploadSuccess={handleVideoUploadSuccess}
        />
      )}

      {/* PDF Upload Modal */}
      {showPDFModal && (
        <PDFUploadModal
          isOpen={showPDFModal}
          onClose={() => setShowPDFModal(false)}
          courseId={course?._id}
          chapterId={chapterId}
          courseTitle={course?.title}
          onUploadSuccess={handlePDFUploadSuccess}
        />
      )}
    </div>
  );
};

export default ChapterContentManagement;
