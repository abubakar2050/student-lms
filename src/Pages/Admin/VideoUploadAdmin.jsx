import React, { useState, useEffect, useRef } from 'react';
import { Upload, Video, CheckCircle, AlertCircle, X, FileVideo, Cloud, Image } from 'lucide-react';
import { toast } from 'react-toastify';
import videoService from '../../services/videoService';
import s3VideoService from '../../services/s3VideoService';
import apiService from '../../services/api';
import partService from '../../services/partService';
import topicService from '../../services/topicService';

const VideoUploadAdmin = () => {
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedPart, setSelectedPart] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [selectedChapter, setSelectedChapter] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoDescription, setVideoDescription] = useState('');
  const [status, setStatus] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // File upload states
  const [selectedFile, setSelectedFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSpeed, setUploadSpeed] = useState(0);
  const [uploadMode] = useState('file'); // Always file upload
  const [uploadMethod] = useState('s3'); // Default to Direct S3 upload
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const [courses, setCourses] = useState([]);
  const [parts, setParts] = useState([]);
  const [topics, setTopics] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [uploadedVideos, setUploadedVideos] = useState([]);

  // Load courses and videos on component mount
  useEffect(() => {
    loadCourses();
    loadRecentVideos();
  }, []);

  // Load parts when course is selected
  useEffect(() => {
    if (selectedCourse) {
      loadParts(selectedCourse);
    } else {
      setParts([]);
      setTopics([]);
      setChapters([]);
    }
  }, [selectedCourse]);

  // Load topics when part is selected
  useEffect(() => {
    if (selectedPart) {
      loadTopics(selectedPart);
    } else {
      setTopics([]);
      setChapters([]);
    }
  }, [selectedPart]);

  // Load chapters when topic is selected
  useEffect(() => {
    if (selectedTopic) {
      loadChapters(selectedTopic);
    } else {
      setChapters([]);
    }
  }, [selectedTopic]);

  const loadCourses = async () => {
    try {
      const response = await apiService.get('/courses?status=all');
      if (response.success) {
        setCourses(response.data.courses);
      }
    } catch (error) {
      console.error('Error loading courses:', error);
      setStatus('❌ Error loading courses');
    }
  };

  const loadParts = async (courseId) => {
    try {
      const response = await partService.getPartsByCourse(courseId);
      if (response.success) {
        setParts(response.data || []);
      }
    } catch (error) {
      console.error('Error loading parts:', error);
      setParts([]);
    }
  };

  const loadTopics = async (partId) => {
    try {
      const response = await topicService.getTopicsByPart(partId);
      if (response.success) {
        setTopics(response.data || []);
      }
    } catch (error) {
      console.error('Error loading topics:', error);
      setTopics([]);
    }
  };

  const loadChapters = async (topicId) => {
    try {
      const response = await apiService.get(`/chapters/topic/${topicId}`);
      if (response.success) {
        setChapters(response.data);
      }
    } catch (error) {
      console.error('Error loading chapters:', error);
      setChapters([]);
    }
  };

  const loadRecentVideos = async () => {
    try {
      const response = await videoService.getVideos({ limit: 5, published: 'all' });
      if (response.success) {
        setUploadedVideos(response.data.videos);
      }
    } catch (error) {
      console.error('Error loading videos:', error);
    }
  };


  // File handling functions
  const handleFileSelect = (file) => {
    try {
      // Use S3 service for validation
      s3VideoService.validateVideoFile(file);
      setSelectedFile(file);
      setStatus(`✅ File selected: ${file.name} (${s3VideoService.formatFileSize(file.size)})`);

      // Auto-fill title if empty
      if (!videoTitle.trim()) {
        const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
        setVideoTitle(nameWithoutExt);
      }
    } catch (error) {
      setStatus(`❌ ${error.message}`);
      setSelectedFile(null);
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    const videoFile = files.find(file => file.type.startsWith('video/'));

    if (videoFile) {
      handleFileSelect(videoFile);
    } else {
      setStatus('❌ Please select a video file');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setStatus('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleThumbnailSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        s3VideoService.validateImageFile(file);
        setThumbnailFile(file);
        setStatus(`✅ Thumbnail selected: ${file.name}`);
      } catch (error) {
        setStatus(`❌ ${error.message}`);
        e.target.value = ''; // Reset input
      }
    }
  };

  const removeThumbnail = () => {
    setThumbnailFile(null);
    const input = document.getElementById('thumbnail-upload');
    if (input) input.value = '';
  };

  const formatUploadSpeed = (speed) => {
    // If speed is already a formatted string, return it as is
    if (typeof speed === 'string') {
      return speed;
    }

    // If speed is a number (bytes per second), format it
    if (typeof speed === 'number') {
      if (speed === 0) return '0 B/s';
      const k = 1024;
      const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
      const i = Math.floor(Math.log(speed) / Math.log(k));
      return parseFloat((speed / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    return '0 B/s';
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    // Validation
    if (!selectedCourse) return toast.error('Please select a course!');
    if (!selectedChapter) return toast.error('Please select a chapter!');
    if (!videoTitle.trim()) return toast.error('Please enter a video title!');

    if (!selectedFile) {
      return toast.error('Please select a video file!');
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadSpeed(0);

    try {
      // File upload - Direct S3 upload
      setStatus('Uploading video to S3...');

      let uploadedThumbnailUrl = null;
      if (thumbnailFile) {
        setStatus('Uploading thumbnail...');
        uploadedThumbnailUrl = await s3VideoService.uploadThumbnail(thumbnailFile);
      }

      const metadata = {
        title: videoTitle,
        description: videoDescription,
        courseId: selectedCourse,
        partId: selectedPart,
        topicId: selectedTopic,
        chapterId: selectedChapter,
        thumbnailUrl: uploadedThumbnailUrl
      };

      const response = await s3VideoService.uploadVideo(
        selectedFile,
        metadata,
        (progressData) => {
          console.log('📊 Progress update:', progressData);
          setUploadProgress(progressData.percentage);
          setUploadSpeed(progressData.speed);
          setStatus(`Uploading to S3... ${progressData.percentage}% (${progressData.speed})`);
        }
      );

      if (response.success) {
        setStatus(`✅ Video uploaded successfully!`);

        // Reload recent videos
        await loadRecentVideos();

        // Reset form after a delay
        setTimeout(() => {
          resetForm();
        }, 3000);
      } else {
        throw new Error(response.message || 'Video upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.error('Error details:', {
        message: error.message,
        status: error.status,
        response: error.response
      });

      let errorMessage = 'Upload failed';
      if (error.status === 400) {
        // Try to get more specific validation error details
        if (error.response && error.response.errors) {
          const validationErrors = error.response.errors.map(err => err.msg).join(', ');
          errorMessage = `Validation failed: ${validationErrors}`;
        } else {
          errorMessage = 'Validation failed. Please check your input.';
        }
      } else if (error.status === 401) {
        errorMessage = 'Authentication required. Please log in again.';
      } else if (error.status === 404) {
        errorMessage = 'Course or chapter not found.';
      } else if (error.status === 500) {
        // Check for specific server storage error
        if (error.message && error.message.includes('Server storage is full')) {
          errorMessage = 'Server storage is full. Please contact the administrator or try again later.';
        } else {
          errorMessage = 'Server error. Please try again later.';
        }
      } else if (error.message) {
        errorMessage = error.message;
      }

      setStatus(`❌ ${errorMessage}`);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      setUploadSpeed(0);
    }
  };

  const resetForm = () => {
    setStatus('');
    setIsUploading(false);
    setVideoTitle('');
    setVideoDescription('');
    setSelectedCourse('');
    setSelectedPart('');
    setSelectedTopic('');
    setSelectedChapter('');
    setSelectedFile(null);
    setThumbnailFile(null);
    setUploadProgress(0);
    setUploadSpeed(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDeleteVideo = async (videoId) => {
    const video = uploadedVideos.find(v => v._id === videoId);
    const videoName = video ? video.title : 'this video';

    toast.warning(
      <div>
        <p className="font-semibold">Delete Video</p>
        <p className="text-sm mt-1">Are you sure you want to delete "{videoName}"? This action cannot be undone.</p>
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => {
              toast.dismiss();
              confirmDeleteVideo(videoId);
            }}
            className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
          >
            Delete
          </button>
          <button
            onClick={() => toast.dismiss()}
            className="px-3 py-1 bg-gray-300 text-gray-700 text-sm rounded hover:bg-gray-400"
          >
            Cancel
          </button>
        </div>
      </div>,
      {
        autoClose: false,
        closeOnClick: false,
        draggable: false,
        closeButton: false,
      }
    );
  };

  const confirmDeleteVideo = async (videoId) => {
    try {
      await videoService.deleteVideo(videoId);
      setUploadedVideos(uploadedVideos.filter(video => video._id !== videoId));
      setStatus('✅ Video deleted successfully');
      toast.success('Video deleted successfully!');
    } catch (error) {
      console.error('Delete error:', error);
      setStatus(`❌ Delete failed: ${error.message}`);
      toast.error('Failed to delete video');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Video Management</h1>
        <p className="text-gray-600">Upload video files directly to your courses</p>
      </div>

      {/* Upload Form */}
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow p-4 sm:p-6">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4 sm:mb-6">Add New Video</h2>

          <form onSubmit={handleUpload} className="space-y-6">
            {/* Course, Part, Topic, and Chapter Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Course *
                </label>
                <select
                  value={selectedCourse}
                  onChange={(e) => {
                    setSelectedCourse(e.target.value);
                    setSelectedPart('');
                    setSelectedTopic('');
                    setSelectedChapter('');
                  }}
                  disabled={isUploading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                  required
                >
                  <option value="">Choose a course</option>
                  {courses.map(course => (
                    <option key={course._id} value={course._id}>{course.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Part *
                </label>
                <select
                  value={selectedPart}
                  onChange={(e) => {
                    setSelectedPart(e.target.value);
                    setSelectedTopic('');
                    setSelectedChapter('');
                  }}
                  disabled={isUploading || !selectedCourse}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                  required
                >
                  <option value="">Choose a part</option>
                  {parts.map(part => (
                    <option key={part._id} value={part._id}>{part.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Topic *
                </label>
                <select
                  value={selectedTopic}
                  onChange={(e) => {
                    setSelectedTopic(e.target.value);
                    setSelectedChapter('');
                  }}
                  disabled={isUploading || !selectedPart}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                  required
                >
                  <option value="">Choose a topic</option>
                  {topics.map(topic => (
                    <option key={topic._id} value={topic._id}>{topic.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Chapter *
                </label>
                <select
                  value={selectedChapter}
                  onChange={(e) => setSelectedChapter(e.target.value)}
                  disabled={isUploading || !selectedTopic}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                  required
                >
                  <option value="">Choose a chapter</option>
                  {chapters.map(chapter => (
                    <option key={chapter._id} value={chapter._id}>{chapter.title}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Video Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Video Title *
              </label>
              <input
                type="text"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                disabled={isUploading}
                placeholder="Enter video title"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                required
              />
            </div>

            {/* Video Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Video Description
              </label>
              <textarea
                value={videoDescription}
                onChange={(e) => setVideoDescription(e.target.value)}
                disabled={isUploading}
                placeholder="Enter video description (optional)"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
              />
            </div>

            {/* Thumbnail Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Thumbnail Image (Optional)
              </label>
              <div className="mt-1 flex items-center space-x-4">
                <label className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                  <span className="flex items-center space-x-2">
                    <Image className="h-5 w-5 text-gray-400" />
                    <span>Select Thumbnail</span>
                  </span>
                  <input
                    id="thumbnail-upload"
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleThumbnailSelect}
                    disabled={isUploading}
                  />
                </label>
                {thumbnailFile && (
                  <div className="flex items-center space-x-2 text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-full border border-gray-200">
                    <span>{thumbnailFile.name}</span>
                    <button
                      type="button"
                      onClick={removeThumbnail}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Recommended size: 1280x720 (16:9). Max 5MB.
              </p>
            </div>

            {/* File Upload Section */}

            {/* File Upload Section */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Video File *
              </label>

              {!selectedFile ? (
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${isDragOver
                    ? 'border-blue-400 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                    }`}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <FileVideo className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                  <div className="text-lg text-gray-600 mb-2">
                    <span className="font-medium text-blue-600 hover:text-blue-500 cursor-pointer">
                      Click to upload
                    </span>
                    {' '}or drag and drop
                  </div>
                  <p className="text-sm text-gray-500">
                    MP4, AVI, MOV, WMV, WebM, MKV (Max 2GB)
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*"
                    onChange={handleFileInputChange}
                    className="hidden"
                  />
                </div>
              ) : (
                <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileVideo className="h-8 w-8 text-blue-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                        <p className="text-xs text-gray-500">
                          {s3VideoService.formatFileSize(selectedFile.size)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeSelectedFile}
                      disabled={isUploading}
                      className="text-gray-400 hover:text-red-500 disabled:opacity-50"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              )}
            </div>



            {/* Upload Progress */}
            {isUploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                {uploadSpeed && uploadSpeed !== '0 B/s' && (
                  <p className="text-xs text-gray-500">
                    Speed: {uploadSpeed}
                  </p>
                )}
              </div>
            )}

            {/* Status */}
            {status && (
              <div className={`p-3 rounded-md text-sm flex items-center ${status.includes('Error') || status.includes('❌')
                ? 'bg-red-50 text-red-700 border border-red-200'
                : status.includes('✅')
                  ? 'bg-green-50 text-green-700 border border-green-200'
                  : 'bg-blue-50 text-blue-700 border border-blue-200'
                }`}>
                {status.includes('❌') && <AlertCircle className="h-4 w-4 mr-2" />}
                {status.includes('✅') && <CheckCircle className="h-4 w-4 mr-2" />}
                {status}
              </div>
            )}

            {/* Submit Button */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                type="submit"
                disabled={
                  isUploading ||
                  !selectedCourse ||
                  !selectedChapter ||
                  !videoTitle.trim() ||
                  !selectedFile
                }
                className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-md font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {isUploading ? 'Uploading...' : 'Upload Video'}
              </button>

              {(selectedFile || status) && (
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={isUploading}
                  className="px-6 py-3 bg-gray-600 text-white rounded-md font-medium hover:bg-gray-700 disabled:bg-gray-400 transition-colors"
                >
                  Reset
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VideoUploadAdmin;
