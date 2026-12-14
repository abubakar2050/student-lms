import React, { useState, useEffect, useRef } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, X, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import apiService from '../../services/api';
import partService from '../../services/partService';
import topicService from '../../services/topicService';

const PDFUploadAdmin = () => {
    const [selectedCourse, setSelectedCourse] = useState('');
    const [selectedPart, setSelectedPart] = useState('');
    const [selectedTopic, setSelectedTopic] = useState('');
    const [selectedChapter, setSelectedChapter] = useState('');
    const [pdfTitle, setPdfTitle] = useState('');
    const [status, setStatus] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    // File upload states
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef(null);

    const [courses, setCourses] = useState([]);
    const [parts, setParts] = useState([]);
    const [topics, setTopics] = useState([]);
    const [chapters, setChapters] = useState([]);
    const [uploadedPDFs, setUploadedPDFs] = useState([]);

    // Load courses on component mount
    useEffect(() => {
        loadCourses();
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

    // Load PDFs when chapter is selected
    useEffect(() => {
        if (selectedChapter) {
            loadChapterPDFs(selectedChapter);
        } else {
            setUploadedPDFs([]);
        }
    }, [selectedChapter]);

    const loadCourses = async () => {
        try {
            const response = await apiService.get('/courses?status=all');
            if (response.success) {
                setCourses(response.data.courses);
            }
        } catch (error) {
            console.error('Error loading courses:', error);
            toast.error('Failed to load courses');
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

    const loadChapterPDFs = async (chapterId) => {
        try {
            const response = await apiService.get(`/chapters/${chapterId}`);
            if (response.success && response.data.pdfFiles) {
                setUploadedPDFs(response.data.pdfFiles);
            }
        } catch (error) {
            console.error('Error loading PDFs:', error);
            setUploadedPDFs([]);
        }
    };

    // File handling functions
    const handleFileSelect = (file) => {
        try {
            // Validate PDF file
            if (!file.type.includes('pdf')) {
                throw new Error('Please select a PDF file');
            }

            // Check file size (max 50MB)
            const maxSize = 50 * 1024 * 1024;
            if (file.size > maxSize) {
                throw new Error('File size must be less than 50MB');
            }

            setSelectedFile(file);
            setStatus(`✅ File selected: ${file.name} (${formatFileSize(file.size)})`);

            // Auto-fill title if empty
            if (!pdfTitle.trim()) {
                const nameWithoutExt = file.name.replace(/\.pdf$/i, '');
                setPdfTitle(nameWithoutExt);
            }
        } catch (error) {
            setStatus(`❌ ${error.message}`);
            toast.error(error.message);
            setSelectedFile(null);
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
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
        const pdfFile = files.find(file => file.type.includes('pdf'));

        if (pdfFile) {
            handleFileSelect(pdfFile);
        } else {
            toast.error('Please select a PDF file');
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

    const handleUpload = async (e) => {
        e.preventDefault();

        // Validation
        if (!selectedCourse) return toast.error('Please select a course!');
        if (!selectedPart) return toast.error('Please select a part!');
        if (!selectedTopic) return toast.error('Please select a topic!');
        if (!selectedChapter) return toast.error('Please select a chapter!');
        if (!pdfTitle.trim()) return toast.error('Please enter a PDF title!');
        if (!selectedFile) return toast.error('Please select a PDF file!');

        setIsUploading(true);
        setUploadProgress(0);

        try {
            setStatus('Uploading PDF...');

            const formData = new FormData();
            formData.append('pdf', selectedFile);
            formData.append('title', pdfTitle);
            formData.append('chapterId', selectedChapter);

            const response = await apiService.uploadFile('/chapters/upload-pdf', formData, (progressEvent) => {
                const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                setUploadProgress(percentCompleted);
                setStatus(`Uploading... ${percentCompleted}%`);
            });

            if (response.success) {
                setStatus('✅ PDF uploaded successfully!');
                toast.success('PDF uploaded successfully!');

                // Reload PDFs
                await loadChapterPDFs(selectedChapter);

                // Reset form after a delay
                setTimeout(() => {
                    resetForm();
                }, 2000);
            } else {
                throw new Error(response.message || 'PDF upload failed');
            }
        } catch (error) {
            console.error('Upload error:', error);
            const errorMessage = error.response?.data?.message || error.message || 'Upload failed';
            setStatus(`❌ ${errorMessage}`);
            toast.error(errorMessage);
        } finally {
            setIsUploading(false);
            setUploadProgress(0);
        }
    };

    const resetForm = () => {
        setStatus('');
        setIsUploading(false);
        setPdfTitle('');
        setSelectedFile(null);
        setUploadProgress(0);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleDeletePDF = async (pdfId) => {
        if (!window.confirm('Are you sure you want to delete this PDF?')) return;

        try {
            const response = await apiService.delete(`/chapters/${selectedChapter}/pdfs/${pdfId}`);
            if (response.success) {
                toast.success('PDF deleted successfully!');
                await loadChapterPDFs(selectedChapter);
            }
        } catch (error) {
            console.error('Delete error:', error);
            toast.error('Failed to delete PDF');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">PDF Management</h1>
                <p className="text-gray-600">Upload PDF files to your course chapters</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Upload Form */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-6">Upload New PDF</h2>

                    <form onSubmit={handleUpload} className="space-y-4">
                        {/* Course Selection */}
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

                        {/* Part Selection */}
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

                        {/* Topic Selection */}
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

                        {/* Chapter Selection */}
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

                        {/* PDF Title */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                PDF Title *
                            </label>
                            <input
                                type="text"
                                value={pdfTitle}
                                onChange={(e) => setPdfTitle(e.target.value)}
                                disabled={isUploading}
                                placeholder="Enter PDF title"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                                required
                            />
                        </div>

                        {/* File Upload Section */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                PDF File *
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
                                    <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                                    <div className="text-sm text-gray-600 mb-2">
                                        <span className="font-medium text-blue-600 hover:text-blue-500 cursor-pointer">
                                            Click to upload
                                        </span>
                                        {' '}or drag and drop
                                    </div>
                                    <p className="text-xs text-gray-500">
                                        PDF files only (Max 50MB)
                                    </p>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".pdf,application/pdf"
                                        onChange={handleFileInputChange}
                                        className="hidden"
                                    />
                                </div>
                            ) : (
                                <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <FileText className="h-8 w-8 text-red-500" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                                                <p className="text-xs text-gray-500">
                                                    {formatFileSize(selectedFile.size)}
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
                        <div className="flex gap-3 pt-4">
                            <button
                                type="submit"
                                disabled={
                                    isUploading ||
                                    !selectedCourse ||
                                    !selectedPart ||
                                    !selectedTopic ||
                                    !selectedChapter ||
                                    !pdfTitle.trim() ||
                                    !selectedFile
                                }
                                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                            >
                                {isUploading ? 'Uploading...' : 'Upload PDF'}
                            </button>

                            {(selectedFile || status) && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    disabled={isUploading}
                                    className="px-4 py-2 bg-gray-600 text-white rounded-md font-medium hover:bg-gray-700 disabled:bg-gray-400 transition-colors"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Uploaded PDFs List */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-6">
                        Uploaded PDFs
                        {selectedChapter && ` (${uploadedPDFs.length})`}
                    </h2>

                    {!selectedChapter ? (
                        <div className="text-center py-12">
                            <FileText className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                            <p className="text-gray-500">Select a chapter to view PDFs</p>
                        </div>
                    ) : uploadedPDFs.length === 0 ? (
                        <div className="text-center py-12">
                            <FileText className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                            <p className="text-gray-500">No PDFs uploaded yet</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {uploadedPDFs.map((pdf) => (
                                <div
                                    key={pdf._id}
                                    className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start space-x-3 flex-1">
                                            <FileText className="h-6 w-6 text-red-500 flex-shrink-0 mt-1" />
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-medium text-gray-900 truncate">{pdf.title}</h3>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    {pdf.fileName} • {formatFileSize(pdf.fileSize)}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-1">
                                                    Uploaded: {new Date(pdf.uploadedAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 ml-4">
                                            <a
                                                href={pdf.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                                title="View PDF"
                                            >
                                                <FileText className="h-4 w-4" />
                                            </a>
                                            <button
                                                onClick={() => handleDeletePDF(pdf._id)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                                title="Delete PDF"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PDFUploadAdmin;
