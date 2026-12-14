import React, { useState } from 'react';
import { FileText, Trash2, Plus, Eye } from 'lucide-react';
import { toast } from 'react-toastify';
import pdfUploadService from '../services/pdfUploadService';
import PDFUploadModal from './PDFUploadModal';

const CoursePDFs = ({ courseId, courseTitle, pdfFiles = [], onPDFUpdate }) => {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [deletingPDF, setDeletingPDF] = useState(null);

  const handleUploadSuccess = (newPDF) => {
    onPDFUpdate && onPDFUpdate();
    setShowUploadModal(false);
  };

  const handleDeletePDF = async (pdfId, pdfTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${pdfTitle}"?`)) {
      return;
    }

    try {
      setDeletingPDF(pdfId);
      await pdfUploadService.deletePDF(courseId, pdfId);
      toast.success('PDF deleted successfully');
      onPDFUpdate && onPDFUpdate();
    } catch (error) {
      console.error('Error deleting PDF:', error);
      toast.error('Failed to delete PDF');
    } finally {
      setDeletingPDF(null);
    }
  };


  const handleViewPDF = (pdfUrl) => {
    try {
      const viewUrl = pdfUploadService.getPDFDownloadUrl(pdfUrl);
      window.open(viewUrl, '_blank');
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
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-lg font-semibold text-gray-900">Course Materials</h4>
          <p className="text-sm text-gray-600">PDF files and documents for this course</p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center space-x-2 bg-[#D5AF72] text-[#0C2340] px-4 py-2 rounded-lg hover:bg-[#0C2340] hover:text-[#F8F8F4] transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add PDF</span>
        </button>
      </div>

      {/* PDF Files List */}
      {pdfFiles.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No PDF files yet</h3>
          <p className="text-gray-600 mb-4">Add course materials, handouts, or supplementary documents</p>
          <button
            onClick={() => setShowUploadModal(true)}
            className="inline-flex items-center space-x-2 bg-[#D5AF72] text-[#0C2340] px-4 py-2 rounded-lg hover:bg-[#0C2340] hover:text-[#F8F8F4] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Upload First PDF</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {pdfFiles.map((pdf) => (
            <div
              key={pdf._id}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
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

      {/* Upload Modal */}
      <PDFUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        courseId={courseId}
        courseTitle={courseTitle}
        onUploadSuccess={handleUploadSuccess}
      />
    </div>
  );
};

export default CoursePDFs;
