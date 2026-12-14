import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Users, Video, FileQuestion, Search, AlertCircle, X, Upload, Image, FileText, User, BookOpen, Award } from 'lucide-react';
import { toast } from 'react-toastify';
import courseService from '../../services/courseService';
import { useNavigate } from 'react-router-dom';

const CourseManagement = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0
  });
  const navigate = useNavigate();

  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    category: '',
    instructor: '',
    price: '',
    level: 'Beginner',
    tags: [],
    requirements: [],
    whatYouWillLearn: [],
    thumbnail: null
  });
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [categories, setCategories] = useState([]);

  const levels = courseService.getLevels();

  // Load courses and categories on component mount
  useEffect(() => {
    loadCourses();
    loadCategories();
  }, [currentPage]);

  // Load categories from API
  const loadCategories = async () => {
    try {
      const categoriesList = await courseService.getCategories();
      setCategories(categoriesList);
    } catch (error) {
      console.error('Error loading categories:', error);
      // Fallback to default categories
      setCategories(['Frontend', 'Backend', 'Database', 'Mobile', 'DevOps', 'AI/ML', 'Other']);
    }
  };

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {
        status: 'all',
        page: currentPage,
        limit: 10
      };
      const response = await courseService.getCourses(params);
      if (response.success) {
        setCourses(response.data.courses || []);
        setPagination(response.data.pagination || {
          current: currentPage,
          pages: 1,
          total: response.data.courses?.length || 0
        });
      } else {
        setError('Failed to load courses');
      }
    } catch (error) {
      console.error('Error loading courses:', error);
      setError('Error loading courses: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || course.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleCreateCourse = async (e) => {
    e.preventDefault();

    // Validate course data
    const errors = courseService.validateCourse(newCourse);
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setValidationErrors([]);

    try {
      // Prepare course data without the thumbnail file object
      let courseData = {
        title: newCourse.title,
        description: newCourse.description,
        category: newCourse.category,
        instructor: newCourse.instructor,
        price: parseFloat(newCourse.price),
        level: newCourse.level,
        tags: newCourse.tags,
        requirements: newCourse.requirements,
        whatYouWillLearn: newCourse.whatYouWillLearn
        // Don't include thumbnail file object
      };

      // Create course first
      const response = await courseService.createCourse(courseData);

      if (response.success && newCourse.thumbnail) {
        // Upload thumbnail if provided
        try {
          console.log('🖼️ Uploading thumbnail for course:', response.data._id);
          console.log('📁 Thumbnail file:', newCourse.thumbnail);

          const thumbnailResponse = await courseService.uploadThumbnail(response.data._id, newCourse.thumbnail);
          console.log('📤 Thumbnail upload response:', thumbnailResponse);

          if (thumbnailResponse.success) {
            console.log('✅ Thumbnail uploaded successfully:', thumbnailResponse.data.thumbnailUrl);
          } else {
            console.error('❌ Thumbnail upload failed:', thumbnailResponse.message);
            setError('Course created but thumbnail upload failed: ' + thumbnailResponse.message);
          }
        } catch (thumbnailError) {
          console.error('❌ Thumbnail upload error:', thumbnailError);
          setError('Course created but thumbnail upload failed: ' + thumbnailError.message);
        }
      } else if (newCourse.thumbnail) {
        console.log('⚠️ Course creation failed, skipping thumbnail upload');
      } else {
        console.log('ℹ️ No thumbnail provided');
      }

      if (response.success) {
        // Reload courses to get the updated list
        await loadCourses();

        // Reset form
        setNewCourse({
          title: '',
          description: '',
          category: '',
          instructor: '',
          price: '',
          level: 'Beginner',
          tags: [],
          requirements: [],
          whatYouWillLearn: [],
          thumbnail: null
        });
        setThumbnailPreview(null);
        setShowCreateModal(false);
        setError('');
      } else {
        setError('Failed to create course: ' + response.message);
      }
    } catch (error) {
      console.error('Error creating course:', error);
      setError('Error creating course: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditCourse = (course) => {
    setEditingCourse(course);
    setNewCourse({
      title: course.title,
      description: course.description,
      category: course.category,
      instructor: course.instructor,
      price: course.price.toString(),
      level: course.level,
      tags: course.tags || [],
      requirements: course.requirements || [],
      whatYouWillLearn: course.whatYouWillLearn || [],
      thumbnail: null
    });
    setThumbnailPreview(course.thumbnail ? (course.thumbnail.startsWith('http') ? course.thumbnail : `http://localhost:5000${course.thumbnail}`) : null);
    setShowEditModal(true);
  };

  const handleUpdateCourse = async (e) => {
    e.preventDefault();

    // Validate course data
    const errors = courseService.validateCourse(newCourse);
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setValidationErrors([]);

    try {
      // Prepare course data without the thumbnail file object
      let courseData = {
        title: newCourse.title,
        description: newCourse.description,
        category: newCourse.category,
        instructor: newCourse.instructor,
        price: parseFloat(newCourse.price),
        level: newCourse.level,
        tags: newCourse.tags,
        requirements: newCourse.requirements,
        whatYouWillLearn: newCourse.whatYouWillLearn
      };

      // Update course
      const response = await courseService.updateCourse(editingCourse._id, courseData);

      if (response.success && newCourse.thumbnail) {
        // Upload new thumbnail if provided
        try {
          const thumbnailResponse = await courseService.uploadThumbnail(editingCourse._id, newCourse.thumbnail);
          if (thumbnailResponse.success) {
            console.log('✅ Thumbnail updated successfully');
          } else {
            setError('Course updated but thumbnail upload failed: ' + thumbnailResponse.message);
          }
        } catch (thumbnailError) {
          console.error('❌ Thumbnail upload error:', thumbnailError);
          setError('Course updated but thumbnail upload failed: ' + thumbnailError.message);
        }
      }

      if (response.success) {
        // Reload courses to get the updated list
        await loadCourses();

        // Reset form and close modal
        setEditingCourse(null);
        setNewCourse({
          title: '',
          description: '',
          category: '',
          instructor: '',
          price: '',
          level: 'Beginner',
          tags: [],
          requirements: [],
          whatYouWillLearn: [],
          thumbnail: null
        });
        setThumbnailPreview(null);
        setShowEditModal(false);
        setError('');
      } else {
        setError('Failed to update course: ' + response.message);
      }
    } catch (error) {
      console.error('Error updating course:', error);
      setError('Error updating course: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    const course = courses.find(c => c._id === courseId);
    const courseName = course ? course.title : 'this course';

    toast.warning(
      <div>
        <p className="font-semibold">Delete Course</p>
        <p className="text-sm mt-1">Are you sure you want to delete "{courseName}"? This action cannot be undone.</p>
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => {
              toast.dismiss();
              confirmDelete(courseId);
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

  const confirmDelete = async (courseId) => {
    try {
      const response = await courseService.deleteCourse(courseId);
      if (response.success) {
        // Remove course from local state
        setCourses(courses.filter(course => course._id !== courseId));
        setError('');
        toast.success('Course deleted successfully!');
      } else {
        setError('Failed to delete course: ' + response.message);
        toast.error('Failed to delete course: ' + response.message);
      }
    } catch (error) {
      console.error('Error deleting course:', error);
      setError('Error deleting course: ' + error.message);
      toast.error('Error deleting course: ' + error.message);
    }
  };

  const handleToggleStatus = async (courseId, currentStatus) => {
    const newStatus = currentStatus === 'Published' ? 'Draft' : 'Published';

    try {
      const response = await courseService.toggleCourseStatus(courseId, newStatus);
      if (response.success) {
        // Update course status in local state
        setCourses(courses.map(course =>
          course._id === courseId ? { ...course, status: newStatus } : course
        ));
        setError('');
      } else {
        setError('Failed to update course status: ' + response.message);
      }
    } catch (error) {
      console.error('Error updating course status:', error);
      setError('Error updating course status: ' + error.message);
    }
  };

  const handleManagePDFs = (course) => {
    // Navigate to PDF management page with course pre-selected
    navigate('/admin/pdfs', { state: { selectedCourse: course } });
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }

      // Validate file size (5MB limit)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        setError('Image size must be less than 5MB');
        return;
      }

      setNewCourse({ ...newCourse, thumbnail: file });

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setThumbnailPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeThumbnail = () => {
    setNewCourse({ ...newCourse, thumbnail: null });
    setThumbnailPreview(null);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Course Management</h1>
          <p className="text-gray-600">Create and manage your courses</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          <span className="hidden sm:inline">Create Course</span>
          <span className="sm:hidden">Create</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All Categories</option>
          {categories.map(category => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <p className="text-red-700">{error}</p>
          <button onClick={() => setError('')} className="ml-auto">
            <X className="h-4 w-4 text-red-500" />
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Loading courses...</span>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="text-center py-12">
          <Video className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No courses found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {courses.length === 0 ? 'Get started by creating your first course.' : 'Try adjusting your search or filter criteria.'}
          </p>
          {courses.length === 0 && (
            <div className="mt-6">
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Course
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Courses Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <div key={course._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="aspect-video bg-gray-100 relative">
                {course.thumbnail ? (
                  <img
                    src={course.thumbnail.startsWith('http') ? course.thumbnail : `http://localhost:5000${course.thumbnail}`}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Image className="h-12 w-12 text-gray-400" />
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${course.status === 'Published'
                    ? 'bg-green-100 text-green-800'
                    : course.status === 'Draft'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                    }`}>
                    {course.status}
                  </span>
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 truncate pr-2">{course.title}</h3>
                  <span className="text-lg font-bold text-blue-600 flex-shrink-0">£{course.price}</span>
                </div>

                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>

                <div className="flex items-center justify-between text-sm text-gray-500 mb-4 h-6">
                  <span className="bg-gray-100 px-2 py-1 rounded text-xs">{course.category}</span>
                  {course.instructor && course.instructor.trim() && (
                    <div className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      <span className="truncate max-w-[100px]">{course.instructor}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-4 text-center text-sm mb-4">
                  <div>
                    <div className="flex items-center justify-center text-gray-400 mb-1">
                      <Users className="h-4 w-4" />
                    </div>
                    <span className="text-gray-900 font-medium">{course.enrolledStudents?.length || 0}</span>
                    <div className="text-xs text-gray-500">Students</div>
                  </div>
                  <div>
                    <div className="flex items-center justify-center text-gray-400 mb-1">
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <span className="text-gray-900 font-medium">{course.parts?.length || 0}</span>
                    <div className="text-xs text-gray-500">Parts</div>
                  </div>
                  <div>
                    <div className="flex items-center justify-center text-gray-400 mb-1">
                      <Award className="h-4 w-4" />
                    </div>
                    <span className="text-gray-900 font-medium truncate px-1" title={course.level || 'Beginner'}>{course.level || 'Beginner'}</span>
                    <div className="text-xs text-gray-500">Level</div>
                  </div>
                </div>


                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => navigate(`/admin/courses/${course._id}/content`)}
                    className="flex-1 min-w-[120px] px-3 py-2 text-sm font-medium bg-purple-100 text-purple-800 rounded-md hover:bg-purple-200 transition-colors"
                  >
                    Manage Content
                  </button>

                  <button
                    onClick={() => handleToggleStatus(course._id, course.status)}
                    className={`flex-1 min-w-[100px] px-3 py-2 text-sm font-medium rounded-md transition-colors ${course.status === 'Published'
                      ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                      : 'bg-green-100 text-green-800 hover:bg-green-200'
                      }`}
                  >
                    {course.status === 'Published' ? 'Unpublish' : 'Publish'}
                  </button>

                  <button
                    onClick={() => handleEditCourse(course)}
                    className="px-3 py-2 text-gray-600 hover:text-blue-600 transition-colors"
                    title="Edit Course"
                  >
                    <Edit className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() => handleManagePDFs(course)}
                    className="px-3 py-2 text-gray-600 hover:text-green-600 transition-colors"
                    title="Manage PDFs"
                  >
                    <FileText className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() => handleDeleteCourse(course._id)}
                    className="px-3 py-2 text-gray-600 hover:text-red-600 transition-colors"
                    title="Delete Course"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Course Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Create New Course</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Validation Errors */}
              {validationErrors.length > 0 && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-red-800 mb-2">Please fix the following errors:</h3>
                  <ul className="text-sm text-red-700 space-y-1">
                    {validationErrors.map((error, index) => (
                      <li key={index}>• {error}</li>
                    ))}
                  </ul>
                </div>
              )}

              <form onSubmit={handleCreateCourse} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Course Title *
                    </label>
                    <input
                      type="text"
                      value={newCourse.title}
                      onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter course title"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price (£) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newCourse.price}
                      onChange={(e) => setNewCourse({ ...newCourse, price: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={newCourse.description}
                    onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe what students will learn in this course"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category *
                    </label>
                    <select
                      value={newCourse.category}
                      onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="">Select category</option>
                      {categories.map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Level
                    </label>
                    <select
                      value={newCourse.level}
                      onChange={(e) => setNewCourse({ ...newCourse, level: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      {levels.map(level => (
                        <option key={level} value={level}>{level}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Instructor *
                    </label>
                    <input
                      type="text"
                      value={newCourse.instructor}
                      onChange={(e) => setNewCourse({ ...newCourse, instructor: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Instructor name"
                      required
                    />
                  </div>
                </div>

                {/* Course Thumbnail */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Course Thumbnail
                  </label>

                  {!thumbnailPreview ? (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleThumbnailChange}
                        className="hidden"
                        id="thumbnail-upload"
                        disabled={isSubmitting}
                      />
                      <label
                        htmlFor="thumbnail-upload"
                        className="cursor-pointer flex flex-col items-center space-y-2"
                      >
                        <Image className="h-8 w-8 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          Click to upload course thumbnail
                        </span>
                        <span className="text-xs text-gray-500">
                          PNG, JPG, GIF up to 5MB
                        </span>
                      </label>
                    </div>
                  ) : (
                    <div className="relative">
                      <img
                        src={thumbnailPreview}
                        alt="Course thumbnail preview"
                        className="w-full h-48 object-cover rounded-lg border border-gray-300"
                      />
                      <button
                        type="button"
                        onClick={removeThumbnail}
                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                        disabled={isSubmitting}
                      >
                        <X className="h-4 w-4" />
                      </button>
                      <div className="mt-2 text-sm text-gray-600">
                        {newCourse.thumbnail?.name} ({(newCourse.thumbnail?.size / 1024 / 1024).toFixed(2)} MB)
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Creating...' : 'Create Course'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Course Modal */}
      {showEditModal && editingCourse && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Edit Course</h2>
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingCourse(null);
                    setNewCourse({
                      title: '',
                      description: '',
                      category: '',
                      instructor: '',
                      price: '',
                      level: 'Beginner',
                      tags: [],
                      requirements: [],
                      whatYouWillLearn: [],
                      thumbnail: null
                    });
                    setThumbnailPreview(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Validation Errors */}
              {validationErrors.length > 0 && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-red-800 mb-2">Please fix the following errors:</h3>
                  <ul className="text-sm text-red-700 space-y-1">
                    {validationErrors.map((error, index) => (
                      <li key={index}>• {error}</li>
                    ))}
                  </ul>
                </div>
              )}

              <form onSubmit={handleUpdateCourse} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Course Title *
                    </label>
                    <input
                      type="text"
                      value={newCourse.title}
                      onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter course title"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price (£)*
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newCourse.price}
                      onChange={(e) => setNewCourse({ ...newCourse, price: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={newCourse.description}
                    onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe what students will learn in this course"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category *
                    </label>
                    <select
                      value={newCourse.category}
                      onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="">Select category</option>
                      {categories.map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Level
                    </label>
                    <select
                      value={newCourse.level}
                      onChange={(e) => setNewCourse({ ...newCourse, level: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      {levels.map(level => (
                        <option key={level} value={level}>{level}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Instructor *
                    </label>
                    <input
                      type="text"
                      value={newCourse.instructor}
                      onChange={(e) => setNewCourse({ ...newCourse, instructor: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Instructor name"
                      required
                    />
                  </div>
                </div>

                {/* Course Thumbnail */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Course Thumbnail
                  </label>

                  {!thumbnailPreview ? (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleThumbnailChange}
                        className="hidden"
                        id="edit-thumbnail-upload"
                        disabled={isSubmitting}
                      />
                      <label
                        htmlFor="edit-thumbnail-upload"
                        className="cursor-pointer flex flex-col items-center space-y-2"
                      >
                        <Image className="h-8 w-8 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          Click to upload new course thumbnail
                        </span>
                        <span className="text-xs text-gray-500">
                          PNG, JPG, GIF up to 5MB
                        </span>
                      </label>
                    </div>
                  ) : (
                    <div className="relative">
                      <img
                        src={thumbnailPreview}
                        alt="Course thumbnail preview"
                        className="w-full h-48 object-cover rounded-lg border border-gray-300"
                      />
                      <button
                        type="button"
                        onClick={removeThumbnail}
                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                        disabled={isSubmitting}
                      >
                        <X className="h-4 w-4" />
                      </button>
                      <div className="mt-2 text-sm text-gray-600">
                        {newCourse.thumbnail?.name ? `${newCourse.thumbnail.name} (${(newCourse.thumbnail.size / 1024 / 1024).toFixed(2)} MB)` : 'Current thumbnail'}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setEditingCourse(null);
                      setNewCourse({
                        title: '',
                        description: '',
                        category: '',
                        instructor: '',
                        price: '',
                        level: 'Beginner',
                        tags: [],
                        requirements: [],
                        whatYouWillLearn: [],
                        thumbnail: null
                      });
                      setThumbnailPreview(null);
                    }}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Updating...' : 'Update Course'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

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

export default CourseManagement;
