import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Video, FileQuestion, ChevronDown, ChevronRight, Loader, Play, Eye, Settings } from 'lucide-react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import chapterService from '../../services/chapterService.js';
import courseService from '../../services/courseService.js';
import videoService from '../../services/videoService.js';
import partService from '../../services/partService.js';
import topicService from '../../services/topicService.js';

const ChapterManagement = () => {
  const navigate = useNavigate();
  const [selectedCourse, setSelectedCourse] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showEditVideoModal, setShowEditVideoModal] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [editingVideo, setEditingVideo] = useState(null);
  const [editingChapter, setEditingChapter] = useState(null);
  const [expandedChapters, setExpandedChapters] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [coursesLoading, setCourseLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // State for data
  const [courses, setCourses] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0
  });

  const [newChapter, setNewChapter] = useState({
    title: '',
    description: '',
    courseId: '',
    partId: '',
    topicId: ''
  });

  const [parts, setParts] = useState([]);
  const [topics, setTopics] = useState([]);

  // Load courses on component mount
  useEffect(() => {
    loadCourses();
  }, []);

  // Load chapters when course is selected
  useEffect(() => {
    if (selectedCourse) {
      loadChapters(selectedCourse);
    } else {
      setChapters([]);
    }
  }, [selectedCourse, currentPage]);

  // Auto-hide messages after 5 seconds
  useEffect(() => {
    if (success || error) {
      const timer = setTimeout(() => {
        setSuccess(null);
        setError(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [success, error]);

  // Load courses
  const loadCourses = async () => {
    try {
      setCourseLoading(true);
      const response = await courseService.getCourses({ status: 'all' });

      // The API returns { data: { courses: [...], pagination: {...} } }
      const coursesData = response?.data?.courses || [];

      if (Array.isArray(coursesData)) {
        setCourses(coursesData);
      } else {
        console.error('Courses data is not an array:', coursesData);
        setCourses([]);
      }
    } catch (error) {
      console.error('Error loading courses:', error);
      setError('Failed to load courses');
      setCourses([]); // Ensure courses is always an array
    } finally {
      setCourseLoading(false);
    }
  };

  // Load chapters for selected course
  const loadChapters = async (courseId) => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 10
      };
      const response = await chapterService.getChaptersByCourseAdmin(courseId, params);
      setChapters(response.data || []);
      setPagination(response.pagination || {
        current: currentPage,
        pages: 1,
        total: response.data?.length || 0
      });
    } catch (error) {
      console.error('Error loading chapters:', error);
      setError('Failed to load chapters');
    } finally {
      setLoading(false);
    }
  };

  const filteredChapters = chapterService.sortChaptersByOrder(chapters);

  const toggleChapterExpansion = (chapterId) => {
    const newExpanded = new Set(expandedChapters);
    if (newExpanded.has(chapterId)) {
      newExpanded.delete(chapterId);
    } else {
      newExpanded.add(chapterId);
    }
    setExpandedChapters(newExpanded);
  };

  // Load parts when course is selected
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

  // Load topics when part is selected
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

  // Handle course change in create modal
  const handleCourseChange = (courseId) => {
    setNewChapter({ ...newChapter, courseId, partId: '', topicId: '' });
    setParts([]);
    setTopics([]);
    if (courseId) {
      loadParts(courseId);
    }
  };

  // Handle part change in create modal
  const handlePartChange = (partId) => {
    setNewChapter({ ...newChapter, partId, topicId: '' });
    setTopics([]);
    if (partId) {
      loadTopics(partId);
    }
  };

  const handleCreateChapter = async (e) => {
    e.preventDefault();

    // Validate that all required fields are filled
    if (!newChapter.courseId || !newChapter.partId || !newChapter.topicId) {
      setError('Please select Course, Part, and Topic');
      return;
    }

    // Validate chapter data
    const validationErrors = chapterService.validateChapter(newChapter);
    if (validationErrors.length > 0) {
      setError(validationErrors.join(', '));
      return;
    }

    try {
      setLoading(true);
      // Create chapter - send data directly to /api/chapters
      const response = await chapterService.createChapter({
        title: newChapter.title,
        description: newChapter.description,
        courseId: newChapter.courseId,
        partId: newChapter.partId,
        topicId: newChapter.topicId
      });

      if (response.success) {
        setSuccess('Chapter created successfully!');
        toast.success('Chapter created successfully!');
      }

      setNewChapter({ title: '', description: '', courseId: '', partId: '', topicId: '' });
      setParts([]);
      setTopics([]);
      setShowCreateModal(false);

      // Reload chapters for the selected course
      if (selectedCourse) {
        await loadChapters(selectedCourse);
      }
    } catch (error) {
      console.error('Error creating chapter:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create chapter';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleEditChapter = (chapter) => {
    setEditingChapter({
      ...chapter,
      courseId: chapter.course?._id || chapter.course
    });
    setShowEditModal(true);
  };

  const handleUpdateChapter = async (e) => {
    e.preventDefault();

    // Validate chapter data
    const validationErrors = chapterService.validateChapter(editingChapter);
    if (validationErrors.length > 0) {
      setError(validationErrors.join(', '));
      return;
    }

    try {
      setLoading(true);
      await chapterService.updateChapter(editingChapter._id, {
        title: editingChapter.title,
        description: editingChapter.description
      });
      setSuccess('Chapter updated successfully!');
      setEditingChapter(null);
      setShowEditModal(false);

      // Reload chapters
      if (selectedCourse) {
        await loadChapters(selectedCourse);
      }
    } catch (error) {
      console.error('Error updating chapter:', error);
      setError(error.message || 'Failed to update chapter');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteChapter = async (chapterId) => {
    const chapter = chapters.find(c => c.id === chapterId);
    const chapterName = chapter ? chapter.title : 'this chapter';

    toast.warning(
      <div>
        <p className="font-semibold">Delete Chapter</p>
        <p className="text-sm mt-1">Are you sure you want to delete "{chapterName}"? This action cannot be undone.</p>
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => {
              toast.dismiss();
              confirmDeleteChapter(chapterId);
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

  const confirmDeleteChapter = async (chapterId) => {
    try {
      setLoading(true);
      await chapterService.deleteChapter(chapterId);
      setSuccess('Chapter deleted successfully!');
      toast.success('Chapter deleted successfully!');

      // Reload chapters
      if (selectedCourse) {
        await loadChapters(selectedCourse);
      }
    } catch (error) {
      console.error('Error deleting chapter:', error);
      setError(error.message || 'Failed to delete chapter');
      toast.error('Failed to delete chapter');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleChapterStatus = async (chapterId, currentStatus) => {
    try {
      setLoading(true);
      await chapterService.toggleChapterStatus(chapterId, !currentStatus);
      setSuccess(`Chapter ${!currentStatus ? 'published' : 'unpublished'} successfully!`);

      // Reload chapters
      if (selectedCourse) {
        await loadChapters(selectedCourse);
      }
    } catch (error) {
      console.error('Error toggling chapter status:', error);
      setError(error.message || 'Failed to update chapter status');
    } finally {
      setLoading(false);
    }
  };

  const handleEditVideo = (video) => {
    setEditingVideo({
      ...video
    });
    setShowEditVideoModal(true);
  };

  const handleUpdateVideo = async (e) => {
    e.preventDefault();

    if (!editingVideo.title.trim()) {
      setError('Video title is required');
      return;
    }

    try {
      setLoading(true);
      await videoService.updateVideo(editingVideo._id, {
        title: editingVideo.title,
        description: editingVideo.description,
        isPublished: editingVideo.isPublished
      });

      setSuccess('Video updated successfully!');
      setEditingVideo(null);
      setShowEditVideoModal(false);

      // Reload chapters to reflect changes
      if (selectedCourse) {
        await loadChapters(selectedCourse);
      }
    } catch (error) {
      console.error('Error updating video:', error);
      setError(error.message || 'Failed to update video');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVideo = async (chapterId, videoId) => {
    const chapter = chapters.find(c => c.id === chapterId);
    const video = chapter?.videos?.find(v => v.id === videoId);
    const videoName = video ? video.title : 'this video';

    toast.warning(
      <div>
        <p className="font-semibold">Delete Video</p>
        <p className="text-sm mt-1">Are you sure you want to delete "{videoName}"? This action cannot be undone.</p>
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => {
              toast.dismiss();
              confirmDeleteVideo(chapterId, videoId);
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

  const confirmDeleteVideo = async (chapterId, videoId) => {

    try {
      setLoading(true);
      await videoService.deleteVideo(videoId);
      setSuccess('Video deleted successfully!');

      // Reload chapters to reflect changes
      if (selectedCourse) {
        await loadChapters(selectedCourse);
      }
    } catch (error) {
      console.error('Error deleting video:', error);
      setError(error.message || 'Failed to delete video');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuiz = (chapterId, quizId) => {
    const chapter = chapters.find(c => c.id === chapterId);
    const quiz = chapter?.quizzes?.find(q => q.id === quizId);
    const quizName = quiz ? quiz.title : 'this quiz';

    toast.warning(
      <div>
        <p className="font-semibold">Delete Quiz</p>
        <p className="text-sm mt-1">Are you sure you want to delete "{quizName}"?</p>
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => {
              toast.dismiss();
              confirmDeleteQuiz(chapterId, quizId);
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

  const confirmDeleteQuiz = (chapterId, quizId) => {
    setChapters(chapters.map(chapter =>
      chapter.id === chapterId
        ? { ...chapter, quizzes: chapter.quizzes.filter(quiz => quiz.id !== quizId) }
        : chapter
    ));
    toast.success('Quiz deleted successfully!');
  };

  const handlePlayVideo = (video) => {
    setSelectedVideo(video);
    setShowVideoModal(true);
  };

  const handleCloseVideoModal = () => {
    setShowVideoModal(false);
    setSelectedVideo(null);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Chapter Management</h1>
          <p className="text-gray-600">Organize course content into chapters</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          disabled={!selectedCourse || loading}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center space-x-2"
        >
          {loading ? <Loader className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />}
          <span>Add Chapter</span>
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex">
            <div className="text-green-800">{success}</div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="text-red-800">{error}</div>
          </div>
        </div>
      )}

      {/* Course Selection */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">Select Course:</label>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            disabled={coursesLoading}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="">{coursesLoading ? 'Loading courses...' : 'Choose a course'}</option>
            {Array.isArray(courses) && courses.map(course => (
              <option key={course._id} value={course._id}>{course.title}</option>
            ))}
          </select>
          {coursesLoading && <Loader className="h-5 w-5 animate-spin text-gray-400" />}
        </div>
      </div>

      {/* Chapters List */}
      {selectedCourse && (
        <div className="space-y-4">
          {loading ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <Loader className="h-8 w-8 animate-spin mx-auto text-blue-600" />
              <p className="text-gray-500 mt-2">Loading chapters...</p>
            </div>
          ) : filteredChapters.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-500">No chapters found for this course.</p>
              <button
                onClick={() => setShowCreateModal(true)}
                disabled={loading}
                className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
              >
                Create First Chapter
              </button>
            </div>
          ) : (
            filteredChapters.map((chapter, index) => (
              <div key={chapter._id} className="bg-white rounded-lg shadow">
                {/* Chapter Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => toggleChapterExpansion(chapter._id)}
                        className="p-1 hover:bg-gray-100 rounded"
                      >

                      </button>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          Chapter {chapter.order}: {chapter.title}
                        </h3>
                        <p className="text-gray-600 text-sm">{chapter.description}</p>
                        <div className="flex items-center space-x-4 mt-1">
                          <span className={`text-xs px-2 py-1 rounded-full ${chapter.isPublished ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {chapter.isPublished ? 'Published' : 'Draft'}
                          </span>
                          <span className="text-xs text-gray-500">
                            Created: {new Date(chapter.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">

                      <button
                        onClick={() => handleToggleChapterStatus(chapter._id, chapter.isPublished)}
                        className={`px-3 py-1 text-xs rounded-lg ${chapter.isPublished ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' : 'bg-green-100 text-green-800 hover:bg-green-200'}`}
                        disabled={loading}
                      >
                        {chapter.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        onClick={() => navigate(`/admin/chapters/${chapter._id}/content`)}
                        className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg"
                        disabled={loading}
                        title="Manage Videos, Quizzes & PDFs"
                      >
                        <Settings className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEditChapter(chapter)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        disabled={loading}
                        title="Edit Chapter"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteChapter(chapter._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        disabled={loading}
                        title="Delete Chapter"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Chapter Content */}
                {expandedChapters.has(chapter._id) && (
                  <div className="p-6 space-y-6">
                    {/* Videos Section */}


                    {/* Quizzes Section */}

                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Create Chapter Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Chapter</h3>
              <form onSubmit={handleCreateChapter} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Course *
                  </label>
                  <select
                    required
                    value={newChapter.courseId}
                    onChange={(e) => handleCourseChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Course</option>
                    {courses && courses.map(course => (
                      <option key={course._id} value={course._id}>{course.title}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Part *
                  </label>
                  <select
                    required
                    value={newChapter.partId}
                    onChange={(e) => handlePartChange(e.target.value)}
                    disabled={!newChapter.courseId}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">Select Part</option>
                    {parts.map(part => (
                      <option key={part._id} value={part._id}>{part.title}</option>
                    ))}
                  </select>
                  {!newChapter.courseId && (
                    <p className="text-xs text-gray-500 mt-1">Select a course first</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Topic *
                  </label>
                  <select
                    required
                    value={newChapter.topicId}
                    onChange={(e) => setNewChapter({ ...newChapter, topicId: e.target.value })}
                    disabled={!newChapter.partId}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">Select Topic</option>
                    {topics.map(topic => (
                      <option key={topic._id} value={topic._id}>{topic.title}</option>
                    ))}
                  </select>
                  {!newChapter.partId && (
                    <p className="text-xs text-gray-500 mt-1">Select a part first</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Chapter Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={newChapter.title}
                    onChange={(e) => setNewChapter({ ...newChapter, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Introduction to Variables"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={newChapter.description}
                    onChange={(e) => setNewChapter({ ...newChapter, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Brief description of this chapter..."
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md disabled:bg-gray-400"
                  >
                    {loading ? 'Creating...' : 'Create Chapter'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Chapter Modal */}
      {showEditModal && editingChapter && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Chapter</h3>
              <form onSubmit={handleUpdateChapter} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Chapter Title
                  </label>
                  <input
                    type="text"
                    required
                    value={editingChapter.title}
                    onChange={(e) => setEditingChapter({ ...editingChapter, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={editingChapter.description}
                    onChange={(e) => setEditingChapter({ ...editingChapter, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setEditingChapter(null);
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md disabled:bg-gray-400"
                  >
                    {loading ? 'Updating...' : 'Update Chapter'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Video Modal */}
      {showEditVideoModal && editingVideo && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Video</h3>
              <form onSubmit={handleUpdateVideo} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Video Title
                  </label>
                  <input
                    type="text"
                    required
                    value={editingVideo.title}
                    onChange={(e) => setEditingVideo({ ...editingVideo, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={editingVideo.description || ''}
                    onChange={(e) => setEditingVideo({ ...editingVideo, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Optional video description"
                  />
                </div>

                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={editingVideo.isPublished || false}
                      onChange={(e) => setEditingVideo({ ...editingVideo, isPublished: e.target.checked })}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Published</span>
                  </label>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditVideoModal(false);
                      setEditingVideo(null);
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md disabled:bg-gray-400"
                  >
                    {loading ? 'Updating...' : 'Update Video'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {showVideoModal && selectedVideo && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-75 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{selectedVideo.title}</h3>
                  {selectedVideo.description && (
                    <p className="text-gray-600 mt-1">{selectedVideo.description}</p>
                  )}
                </div>
                <button
                  onClick={handleCloseVideoModal}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                >
                  ×
                </button>
              </div>

              {/* Video Player */}
              <div className="relative bg-black/50 rounded-lg overflow-hidden">
                {selectedVideo.cloudinaryUrl ? (
                  <video
                    controls
                    className="w-full h-auto max-h-96"
                    poster={selectedVideo.thumbnailUrl}
                    preload="metadata"
                  >
                    <source src={selectedVideo.cloudinaryUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  <div className="flex items-center justify-center h-64 bg-gray-100">
                    <div className="text-center">
                      <Video className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Video not available</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Video Info */}


            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      {selectedCourse && pagination.pages > 1 && (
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
                {' '}chapters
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
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${currentPage === page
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

export default ChapterManagement;
