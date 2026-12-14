import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Play,
  Clock,
  BookOpen,
  Award,
  CheckCircle,
  Video,
  FileText,
  CheckCircle2,
  RotateCcw,
  PlayCircle,
  Lock,
  Eye,
  Calendar,
  User,
  Star,
  ChevronRight,
  Download,
  Share2
} from 'lucide-react';
import { toast } from 'react-toastify';
import chapterService from '../services/chapterService';
import quizService from '../services/quizService';
import progressService from '../services/progressService';
import VideoPlayer from '../Components/VideoPlayer';
import PDFViewerModal from '../Components/PDFViewerModal';

import apiService from '../services/api';

const ChapterView = () => {
  const { chapterId } = useParams();
  const navigate = useNavigate();
  const [chapter, setChapter] = useState(null);
  const [restrictions, setRestrictions] = useState({ chapters: [] });
  const [videos, setVideos] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [progressLoading, setProgressLoading] = useState(false);
  const [videoProgress, setVideoProgress] = useState({});
  const [selectedPDF, setSelectedPDF] = useState(null);
  const [showPDFModal, setShowPDFModal] = useState(false);

  useEffect(() => {
    loadChapter();
  }, [chapterId]);

  useEffect(() => {
    if (chapterId) {
      checkChapterStatus();
    }
  }, [chapterId]);

  const loadChapter = async () => {
    try {
      setLoading(true);
      const response = await chapterService.getChapter(chapterId);
      if (response.success) {
        setChapter(response.data);
        setVideos(response.data.videos || []);

        // Fetch restrictions immediately after getting course ID
        const courseId = response.data.course?._id || response.data.course;
        if (courseId) {
          fetchRestrictions(courseId);
        }

        // ... existing quizzes loading logic
        try {
          const quizzesResponse = await quizService.getQuizzesByChapter(chapterId, true); // true = student endpoint
          if (quizzesResponse.success && quizzesResponse.data) {
            setQuizzes(Array.isArray(quizzesResponse.data) ? quizzesResponse.data : []);
          } else {
            setQuizzes(response.data.quizzes || []);
          }
        } catch (quizError) {
          console.error('Failed to load quizzes:', quizError);
          setQuizzes(response.data.quizzes || []);
        }
      } else {
        setError('Failed to load chapter');
      }
    } catch (error) {
      console.error('Error loading chapter:', error);
      setError('Failed to load chapter');
    } finally {
      setLoading(false);
    }
  };

  const fetchRestrictions = async (courseId) => {
    try {
      const response = await apiService.get(`/access-control/my-permissions/${courseId}`);
      if (response.success && response.data) {
        setRestrictions({
          chapters: response.data.restrictedChapters || []
        });
      }
    } catch (error) {
      console.error('Error fetching restrictions:', error);
    }
  };

  // Check restriction
  if (!loading && chapter && restrictions.chapters.includes(chapterId)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Lock className="h-12 w-12 text-red-500 mx-auto mb-2" />
          <h2 className="text-xl font-bold text-gray-900">Access Restricted</h2>
          <p className="text-gray-600 mt-2">You do not have access to this chapter.</p>
          <button onClick={() => navigate('/dashboard')} className="mt-4 text-[#D5AF72]">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const checkChapterStatus = async () => {
    try {
      const response = await progressService.getChapterStatus(chapterId);
      if (response.success) {
        setIsCompleted(response.data.isCompleted || false);
      }
    } catch (error) {
      console.error('Error checking chapter status:', error);
      // Don't show error to user, just assume not completed
      setIsCompleted(false);
    }
  };

  const handleMarkComplete = async () => {
    try {
      setProgressLoading(true);
      const response = await progressService.markChapterComplete(chapterId);
      if (response.success) {
        setIsCompleted(true);
        // Show success message
        toast.success('Chapter marked as complete! Your progress has been updated.');
      } else {
        toast.error('Failed to mark chapter as complete. Please try again.');
      }
    } catch (error) {
      console.error('Error marking chapter complete:', error);
      toast.error('Failed to mark chapter as complete. Please try again.');
    } finally {
      setProgressLoading(false);
    }
  };

  const handleMarkIncomplete = async () => {
    try {
      setProgressLoading(true);
      const response = await progressService.markChapterIncomplete(chapterId);
      if (response.success) {
        setIsCompleted(false);
        toast.success('Chapter marked as incomplete. Your progress has been updated.');
      } else {
        toast.error('Failed to mark chapter as incomplete. Please try again.');
      }
    } catch (error) {
      console.error('Error marking chapter incomplete:', error);
      toast.error('Failed to mark chapter as incomplete. Please try again.');
    } finally {
      setProgressLoading(false);
    }
  };

  const handleStartQuiz = (quizId) => {
    navigate(`/quiz/${quizId}`);
  };

  const handleViewPDF = (pdf) => {
    setSelectedPDF(pdf);
    setShowPDFModal(true);
  };

  const handleClosePDFModal = () => {
    setShowPDFModal(false);
    setSelectedPDF(null);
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

  // Helper function to generate video thumbnail
  const generateVideoThumbnail = (video) => {
    // If video has a thumbnail URL, use it
    if (video.thumbnailUrl) {
      return video.thumbnailUrl;
    }

    // For Cloudinary videos, generate thumbnail URL
    if (video.cloudinaryUrl) {
      // Extract public ID from Cloudinary URL
      const urlParts = video.cloudinaryUrl.split('/');
      const publicId = urlParts[urlParts.length - 1].split('.')[0];
      return `https://res.cloudinary.com/demo/image/fetch/w_640,h_360,c_fill,f_auto,q_auto/${video.cloudinaryUrl}`;
    }

    // For YouTube videos, generate thumbnail
    if (video.videoUrl && video.videoUrl.includes('youtube.com')) {
      const videoId = video.videoUrl.includes('youtu.be')
        ? video.videoUrl.split('youtu.be/')[1]?.split('?')[0]
        : video.videoUrl.split('v=')[1]?.split('&')[0];
      return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    }

    // For Vimeo videos, we'd need to use their API, for now return null
    if (video.videoUrl && video.videoUrl.includes('vimeo.com')) {
      return null;
    }

    return null;
  };

  // Helper function to format duration
  const formatDuration = (seconds) => {
    if (!seconds || seconds === 0) return '0:00';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  // Helper function to get video progress
  const getVideoProgress = (videoId) => {
    return videoProgress[videoId] || { currentTime: 0, duration: 0, watchedPercentage: 0, isCompleted: false };
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading chapter...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-red-600 mb-4">{error}</div>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!chapter) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-gray-600 mb-4">Chapter not found</div>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Modern Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
                <span className="hidden sm:inline">Back to Dashboard</span>
              </button>
              <div className="h-6 w-px bg-gray-300"></div>
              <div className="flex items-center space-x-2">
                <BookOpen className="h-5 w-5 text-blue-600" />
                <span className="text-sm text-gray-600">Chapter</span>
              </div>
            </div>

            {/* Chapter Progress */}
            <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${isCompleted
                ? 'bg-green-100 text-green-800'
                : 'bg-blue-100 text-blue-800'
                }`}>
                {isCompleted ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Completed</span>
                  </>
                ) : (
                  <>
                    <Clock className="h-4 w-4" />
                    <span>In Progress</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 sm:p-8 text-white">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between">
              <div className="flex-1">
                <h1 className="text-3xl sm:text-4xl font-bold mb-4">{chapter.title}</h1>
                <p className="text-lg sm:text-xl text-blue-100 mb-6 max-w-3xl">{chapter.description}</p>

                <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-blue-100">
                  <div className="flex items-center space-x-2">
                    <Video className="h-5 w-5" />
                    <span className="text-sm sm:text-base">{videos.length} videos</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Award className="h-5 w-5" />
                    <span className="text-sm sm:text-base">{quizzes.length} quizzes</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FileText className="h-5 w-5" />
                    <span className="text-sm sm:text-base">{chapter.pdfFiles?.length || 0} materials</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col space-y-3 mt-6 md:mt-0 md:ml-8 w-full md:w-auto">
                <button
                  onClick={isCompleted ? handleMarkIncomplete : handleMarkComplete}
                  disabled={progressLoading}
                  className={`flex items-center justify-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all w-full md:w-auto ${isCompleted
                    ? 'bg-orange-500 hover:bg-orange-600 disabled:bg-orange-400'
                    : 'bg-green-500 hover:bg-green-600 disabled:bg-green-400'
                    }`}
                >
                  {progressLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Updating...</span>
                    </>
                  ) : isCompleted ? (
                    <>
                      <RotateCcw className="h-5 w-5" />
                      <span>Mark Incomplete</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-5 w-5" />
                      <span>Mark Complete</span>
                    </>
                  )}
                </button>


              </div>
            </div>
          </div>
        </div>

        {/* Video Grid Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Course Content</h2>

          </div>

          {videos.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <Video className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No videos available yet</h3>
              <p className="text-gray-500">Check back later for course content.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {videos.map((video, index) => {
                const progress = getVideoProgress(video._id);
                const thumbnail = generateVideoThumbnail(video);

                return (
                  <div
                    key={video._id}
                    className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group overflow-hidden"
                    onClick={() => setSelectedVideo(video)}
                  >
                    {/* Video Thumbnail */}
                    <div className="relative bg-gray-900 aspect-video overflow-hidden">
                      {thumbnail ? (
                        <img
                          src={thumbnail}
                          alt={video.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}

                      {/* Fallback thumbnail */}
                      <div
                        className={`w-full h-full flex items-center justify-center ${thumbnail ? 'hidden' : 'flex'}`}
                        style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                      >
                        <div className="text-center text-white">
                          <Video className="h-12 w-12 mx-auto mb-2 opacity-80" />
                          <p className="text-sm font-medium">{video.title}</p>
                        </div>
                      </div>

                      {/* Play Button Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 bg-opacity-20 group-hover:bg-opacity-30 transition-all">
                        <div className="bg-white/90 rounded-full p-4 group-hover:bg-white group-hover:scale-110 transition-all shadow-lg">
                          <Play className="h-8 w-8 text-gray-800 fill-gray-800 ml-1" />
                        </div>
                      </div>

                      {/* Video Duration */}
                      {video.duration > 0 && (
                        <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-sm font-medium">
                          {formatDuration(video.duration)}
                        </div>
                      )}

                      {/* Progress Bar */}
                      {progress.watchedPercentage > 0 && (
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-600">
                          <div
                            className="h-full bg-blue-500 transition-all duration-300"
                            style={{ width: `${progress.watchedPercentage}%` }}
                          />
                        </div>
                      )}

                      {/* Completion Badge */}
                      {progress.isCompleted && (
                        <div className="absolute top-2 right-2 bg-green-500 text-white p-1 rounded-full">
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                      )}

                    </div>

                    {/* Video Info */}
                    <div className="p-6">
                      <div className="mb-3">
                        <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                          {video.title}
                        </h3>
                      </div>

                      {video.description && (
                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{video.description}</p>
                      )}

                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-4 text-gray-500">
                          {video.duration > 0 && (
                            <div className="flex items-center space-x-1">
                              <Clock className="h-4 w-4" />
                              <span>{formatDuration(video.duration)}</span>
                            </div>
                          )}
                          {video.views > 0 && (
                            <div className="flex items-center space-x-1">
                              <Eye className="h-4 w-4" />
                              <span>{video.views}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center space-x-2">
                          {progress.isCompleted ? (
                            <span className="text-green-600 font-medium flex items-center space-x-1">
                              {/* <CheckCircle2 className="h-4 w-4" />
                              <span>Completed</span> */}
                            </span>
                          ) : progress.watchedPercentage > 0 ? (
                            <span className="text-blue-600 font-medium">
                              {Math.round(progress.watchedPercentage)}% watched
                            </span>
                          ) : (
                            <span className="text-gray-500"></span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quizzes Section */}
        {quizzes && quizzes.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                <Award className="h-6 w-6 mr-2 text-green-600" />
                Quizzes ({quizzes.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {quizzes.map((quiz) => (
                <div key={quiz._id} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all border border-green-100">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <div className="bg-green-100 p-2 rounded-lg">
                          <Award className="h-6 w-6 text-green-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{quiz.title}</h3>
                          {quiz.description && (
                            <p className="text-sm text-gray-600 mt-1">{quiz.description}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Questions</span>
                        <span className="font-medium text-gray-900">{quiz.totalQuestions}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Time Limit</span>
                        <span className="font-medium text-gray-900">{quiz.timeLimit} min</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Passing Score</span>
                        <span className="font-medium text-gray-900">{quiz.passingScore}%</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Attempts</span>
                        <span className="font-medium text-gray-900">{quiz.maxAttempts}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleStartQuiz(quiz._id)}
                      className="w-full bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2 font-medium"
                    >
                      <Play className="h-5 w-5" />
                      <span>Start Quiz</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PDFs Section */}
        {chapter?.pdfFiles && chapter.pdfFiles.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                <FileText className="h-6 w-6 mr-2 text-red-600" />
                Materials ({chapter.pdfFiles.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {chapter.pdfFiles.map((pdf) => (
                <div key={pdf._id} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all border border-red-100">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="bg-red-100 p-3 rounded-lg">
                          <FileText className="h-6 w-6 text-red-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-gray-900 truncate">{pdf.title}</h3>
                          <p className="text-xs text-gray-500 mt-1 truncate">{pdf.fileName}</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">File Size</span>
                        <span className="font-medium text-gray-900">{formatFileSize(pdf.fileSize)}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Uploaded</span>
                        <span className="font-medium text-gray-900">{formatDate(pdf.uploadedAt)}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleViewPDF(pdf)}
                      className="w-full bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-2 font-medium"
                    >
                      <Eye className="h-5 w-5" />
                      <span>View PDF</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Video Player Modal */}
      {selectedVideo && (
        <VideoPlayer
          video={selectedVideo}
          courseId={chapter?.course?._id || chapter?.course}
          chapterId={chapterId}
          onClose={() => setSelectedVideo(null)}
        />
      )}

      {/* PDF Viewer Modal */}
      {showPDFModal && selectedPDF && (
        <PDFViewerModal
          isOpen={showPDFModal}
          onClose={handleClosePDFModal}
          pdfUrl={selectedPDF.url && /^https?:\/\//i.test(selectedPDF.url)
            ? selectedPDF.url
            : `${apiService.baseURL}/student-chapters/${chapterId}/pdfs/${selectedPDF._id}/content`}
          pdfTitle={selectedPDF.title}
        />
      )}
    </div>
  );
};

export default ChapterView;