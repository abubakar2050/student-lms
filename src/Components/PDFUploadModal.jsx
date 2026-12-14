import React, { useState, useEffect } from 'react';
import { X, Upload, FileText, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import pdfUploadService from '../services/pdfUploadService';
import chapterService from '../services/chapterService';

const PDFUploadModal = ({ isOpen, onClose, courseId, chapterId, courseTitle, onUploadSuccess }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [title, setTitle] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [chapters, setChapters] = useState([]);
  const [selectedChapterId, setSelectedChapterId] = useState(chapterId || '');
  const [loadingChapters, setLoadingChapters] = useState(false);

  // Load chapters when modal opens and courseId is provided
  useEffect(() => {
    if (isOpen && courseId && !chapterId) {
      loadChapters();
    }
  }, [isOpen, courseId, chapterId]);

  const loadChapters = async () => {
    try {
      setLoadingChapters(true);
      // Use admin method to get chapters (no enrollment check)
      const response = await chapterService.getChaptersByCourseAdmin(courseId);
      if (response.success) {
        setChapters(response.data);
        // Auto-select first chapter if none selected
        if (response.data.length > 0 && !selectedChapterId) {
          setSelectedChapterId(response.data[0]._id);
        }
      }
    } catch (error) {
      console.error('Error loading chapters:', error);
      toast.error('Failed to load chapters');
    } finally {
      setLoadingChapters(false);
    }
  };

  const handleFileSelect = (file) => {
    if (!file) return;

    // Validate file type
    if (file.type !== 'application/pdf') {
      toast.error('Please select a PDF file');
      return;
    }

    // Validate file size (50MB limit)
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      toast.error('File size must be less than 50MB');
      return;
    }

    setSelectedFile(file);
    
    // Auto-generate title from filename if not provided
    if (!title) {
      const fileName = file.name.replace(/\.[^/.]+$/, ""); // Remove extension
      setTitle(fileName);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !title.trim()) {
      toast.error('Please select a file and enter a title');
      return;
    }

    // If no chapter is pre-selected, require user to select one
    if (!chapterId && !selectedChapterId) {
      toast.error('Please select a chapter to upload the PDF to');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);

      // Use chapterId if provided (from chapter content management), otherwise use selectedChapterId
      const targetChapterId = chapterId || selectedChapterId;
      
      const response = await pdfUploadService.uploadChapterPDF(
        selectedFile,
        courseId,
        targetChapterId,
        title.trim(),
        (progress) => {
          setUploadProgress(progress.percentage);
        }
      );

      if (response.success) {
        toast.success('PDF uploaded successfully!');
        onUploadSuccess && onUploadSuccess(response.data);
        handleClose();
      } else {
        toast.error('Failed to upload PDF');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload PDF');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setTitle('');
    setUploading(false);
    setUploadProgress(0);
    setDragActive(false);
    setSelectedChapterId(chapterId || '');
    setChapters([]);
    onClose();
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Upload PDF</h3>
            <p className="text-sm text-gray-600">Add a PDF file to {courseTitle}</p>
          </div>
          <button
            onClick={handleClose}
            disabled={uploading}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* File Upload Area */}
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors relative ${
              dragActive
                ? 'border-[#D5AF72] bg-[#D5AF72]/5'
                : selectedFile
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            {selectedFile ? (
              <div className="space-y-2">
                <CheckCircle className="w-8 h-8 text-green-500 mx-auto" />
                <div className="text-sm font-medium text-gray-900">{selectedFile.name}</div>
                <div className="text-xs text-gray-500">{formatFileSize(selectedFile.size)}</div>
                <button
                  onClick={() => setSelectedFile(null)}
                  className="text-xs text-red-600 hover:text-red-800 mt-2"
                  disabled={uploading}
                >
                  Remove file
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="w-8 h-8 text-gray-400 mx-auto" />
                <div className="text-sm text-gray-600">
                  <span className="font-medium text-[#D5AF72]">Select a PDF file</span> or drag and drop
                </div>
                <div className="text-xs text-gray-500">PDF files only (max 50MB)</div>
                <button
                  onClick={() => document.getElementById('pdf-file-input').click()}
                  disabled={uploading}
                  className="mt-3 px-4 py-2 bg-[#D5AF72] text-[#0C2340] text-sm rounded-lg hover:bg-[#0C2340] hover:text-[#F8F8F4] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Choose File
                </button>
              </div>
            )}
            
            <input
              id="pdf-file-input"
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileInputChange}
              disabled={uploading}
              className="hidden"
            />
          </div>

          {/* Chapter Selection - Only show if no chapterId is provided */}
          {!chapterId && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Chapter *
              </label>
              {loadingChapters ? (
                <div className="flex items-center space-x-2 text-gray-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading chapters...</span>
                </div>
              ) : (
                <select
                  value={selectedChapterId}
                  onChange={(e) => setSelectedChapterId(e.target.value)}
                  disabled={uploading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D5AF72] focus:border-[#D5AF72] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">Select a chapter</option>
                  {chapters.map((chapter) => (
                    <option key={chapter._id} value={chapter._id}>
                      Chapter {chapter.order}: {chapter.title}
                    </option>
                  ))}
                </select>
              )}
              {chapters.length === 0 && !loadingChapters && (
                <p className="text-sm text-red-600 mt-1">
                  No chapters found for this course. Please create chapters first.
                </p>
              )}
            </div>
          )}

          {/* Title Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              PDF Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter a title for this PDF"
              disabled={uploading}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D5AF72] focus:border-[#D5AF72] disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>

          {/* Upload Progress */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Uploading...</span>
                <span className="text-gray-900 font-medium">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-[#D5AF72] h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* File Requirements */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-blue-800">
                <div className="font-medium mb-1">File Requirements:</div>
                <ul className="space-y-1 text-blue-700">
                  <li>• Only PDF files are allowed</li>
                  <li>• Maximum file size: 50MB</li>
                  <li>• Files will be stored securely on AWS S3</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200">
          <button
            onClick={handleClose}
            disabled={uploading}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={!selectedFile || !title.trim() || uploading}
            className="px-4 py-2 text-sm font-medium text-[#0C2340] bg-[#D5AF72] rounded-lg hover:bg-[#0C2340] hover:text-[#F8F8F4] disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {uploading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                <span>Upload PDF</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PDFUploadModal;
