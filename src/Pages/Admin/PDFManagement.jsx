import React, { useState, useEffect } from 'react';
import { FileText, Search, AlertCircle, X, BookOpen, Plus, Eye, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import courseService from '../../services/courseService';
import PDFUploadModal from '../../Components/PDFUploadModal';
import { useLocation } from 'react-router-dom';

const PDFManagement = () => {
  const location = useLocation();
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [deletingPDF, setDeletingPDF] = useState(null);
  const [categories, setCategories] = useState([]);

  // Load courses and categories on component mount
  useEffect(() => {
    loadCourses();
    loadCategories();
    
    // Check if a course was pre-selected from navigation
    if (location.state?.selectedCourse) {
      setSelectedCourse(location.state.selectedCourse);
    }
  }, [location.state]);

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
        page: 1,
        limit: 100 // Load more courses for selection
      };
      const response = await courseService.getCourses(params);
      if (response.success) {
        setCourses(response.data.courses || []);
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

  const handleCourseSelect = (course) => {
    setSelectedCourse(course);
  };

  const handleUploadSuccess = () => {
    // Reload courses to get updated PDF information
    loadCourses();
    setShowUploadModal(false);
  };

  const handleDeletePDF = async (pdfId, pdfTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${pdfTitle}"?`)) {
      return;
    }

    try {
      setDeletingPDF(pdfId);
      const response = await fetch(`/api/courses/${selectedCourse._id}/pdfs/${pdfId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        toast.success('PDF deleted successfully');
        // Reload courses to get updated PDF information
        loadCourses();
        // Update selected course with new PDF list
        const updatedCourse = courses.find(c => c._id === selectedCourse._id);
        if (updatedCourse) {
          setSelectedCourse(updatedCourse);
        }
      } else {
        throw new Error('Failed to delete PDF');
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
      // Open PDF in new tab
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">PDF Management</h1>
          <p className="text-gray-600">Upload and manage PDF files for your courses</p>
        </div>
        {selectedCourse && (
          <button
            onClick={() => setShowUploadModal(true)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4 mr-2" />
            Upload PDF
          </button>
        )}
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Course Selection Panel */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Course</h3>
            
            
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Loading courses...</span>
              </div>
            ) : filteredCourses.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No courses found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Try adjusting your search or filter criteria.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredCourses.map((course) => (
                  <button
                    key={course._id}
                    onClick={() => handleCourseSelect(course)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      selectedCourse?._id === course._id
                        ? 'border-blue-500 bg-blue-50 text-blue-900'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium truncate">{course.title}</h4>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{course.description}</p>
                        <div className="flex items-center space-x-2 mt-2">
                          <span className="text-xs bg-gray-100 px-2 py-1 rounded">{course.category}</span>
                          <span className="text-xs text-gray-500">{course.level}</span>
                        </div>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                          <span className="flex items-center">
                            <FileText className="w-3 h-3 mr-1" />
                            {course.pdfFiles?.length || 0} PDFs
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* PDF Management Panel */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            {selectedCourse ? (
              <div className="space-y-4">
                {/* Selected Course Info */}
                 

                {/* PDF Files List */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Course Materials</h4>
                  
                  {selectedCourse.pdfFiles?.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                      <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No PDF files yet</h3>
                      <p className="text-gray-600 mb-4">Add course materials, handouts, or supplementary documents</p>
                      <button
                        onClick={() => setShowUploadModal(true)}
                        className="inline-flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Upload First PDF</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedCourse.pdfFiles?.map((pdf) => (
                        <div
                          key={pdf._id}
                          className="bg-gray-50 border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-3 flex-1">
                              <div className="flex-shrink-0">
                                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                                  <FileText className="w-5 h-5 text-red-600" />
                                </div>
                              </div>
                              <div className="flex-1 min-w-0">
                                <h5 className="text-sm font-medium text-gray-900 truncate">
                                  {pdf.title}
                                </h5>
                                <p className="text-xs text-gray-500 mt-1">
                                  {pdf.fileName} • {formatFileSize(pdf.fileSize)}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                  Uploaded {formatDate(pdf.uploadedAt)}
                                </p>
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
                                className="p-2 text-gray-400 hover:text-red-600 transition-colors disabled:opacity-50"
                                title="Delete PDF"
                              >
                                {deletingPDF === pdf._id ? (
                                  <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Select a Course</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Choose a course from the left panel to manage its PDF files
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      {selectedCourse && (
        <PDFUploadModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          courseId={selectedCourse._id}
          courseTitle={selectedCourse.title}
          onUploadSuccess={handleUploadSuccess}
        />
      )}
    </div>
  );
};

export default PDFManagement;
