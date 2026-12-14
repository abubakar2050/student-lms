import React, { useState, useEffect } from 'react';
import { X, FileText, Loader2, AlertCircle, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Worker is served from /public/pdfjs/ with correct MIME type via .htaccess
pdfjs.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs';

const PDFViewerModal = ({ isOpen, onClose, pdfUrl, pdfTitle }) => {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showRightClickWarning, setShowRightClickWarning] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      setHasError(false);
      setErrorMessage('');
      setPageNumber(1);
      setNumPages(null);

      // Auto-adjust scale based on screen size
      const updateScale = () => {
        if (window.innerWidth < 640) setScale(0.6);
        else if (window.innerWidth < 768) setScale(0.8);
        else if (window.innerWidth < 1024) setScale(1.0);
        else setScale(1.5);
      };
      updateScale();
      window.addEventListener('resize', updateScale);

      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';

      // Block right-click
      const handleGlobalContextMenu = (e) => {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        setShowRightClickWarning(true);
        setTimeout(() => setShowRightClickWarning(false), 2000);
        return false;
      };

      const handleGlobalMouseDown = (e) => {
        if (e.button === 2) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          setShowRightClickWarning(true);
          setTimeout(() => setShowRightClickWarning(false), 2000);
          return false;
        }
      };

      // Block selection
      const handleSelectStart = (e) => {
        e.preventDefault();
        return false;
      };

      // Block copy
      const handleCopy = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setShowRightClickWarning(true);
        setTimeout(() => setShowRightClickWarning(false), 2000);
        return false;
      };

      // Block keyboard shortcuts
      const handleKeyDown = (e) => {
        if (
          (e.ctrlKey || e.metaKey) &&
          (e.key === 's' || e.key === 'S' || e.key === 'p' || e.key === 'P' ||
           e.key === 'a' || e.key === 'A' || e.key === 'c' || e.key === 'C')
        ) {
          e.preventDefault();
          e.stopPropagation();
          setShowRightClickWarning(true);
          setTimeout(() => setShowRightClickWarning(false), 2000);
          return false;
        }
        if (e.key === 'F12') { e.preventDefault(); return false; }
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) {
          e.preventDefault(); return false;
        }
        if ((e.ctrlKey || e.metaKey) && e.key === 'u') { e.preventDefault(); return false; }

        // Arrow key navigation
        if (e.key === 'ArrowLeft' && e.target.tagName !== 'INPUT') { e.preventDefault(); goToPrevPage(); }
        if (e.key === 'ArrowRight' && e.target.tagName !== 'INPUT') { e.preventDefault(); goToNextPage(); }
      };

      const handleDragStart = (e) => { e.preventDefault(); return false; };

      document.addEventListener('contextmenu', handleGlobalContextMenu, true);
      document.addEventListener('mousedown', handleGlobalMouseDown, true);
      document.addEventListener('selectstart', handleSelectStart, true);
      document.addEventListener('copy', handleCopy, true);
      document.addEventListener('keydown', handleKeyDown, true);
      document.addEventListener('dragstart', handleDragStart, true);

      return () => {
        window.removeEventListener('resize', updateScale);
        document.removeEventListener('contextmenu', handleGlobalContextMenu, true);
        document.removeEventListener('mousedown', handleGlobalMouseDown, true);
        document.removeEventListener('selectstart', handleSelectStart, true);
        document.removeEventListener('copy', handleCopy, true);
        document.removeEventListener('keydown', handleKeyDown, true);
        document.removeEventListener('dragstart', handleDragStart, true);
        document.body.style.overflow = 'unset';
      };
    }
  }, [isOpen, pdfUrl]);

  function onDocumentLoadSuccess({ numPages }) {
    setNumPages(numPages);
    setIsLoading(false);
    setHasError(false);
  }

  function onDocumentLoadError(error) {
    console.error('Error loading PDF:', error);
    setIsLoading(false);
    setHasError(true);
    setErrorMessage('Unable to display this PDF. The file may be inaccessible.');
  }

  const goToPrevPage = () => setPageNumber(p => Math.max(1, p - 1));
  const goToNextPage = () => setPageNumber(p => Math.min(numPages || 1, p + 1));
  const zoomIn = () => setScale(s => Math.min(3, s + 0.25));
  const zoomOut = () => setScale(s => Math.max(0.5, s - 0.25));

  if (!isOpen) return null;

  const resolvedPdfUrl = typeof pdfUrl === 'string' ? pdfUrl : pdfUrl?.url || '';

  return (
    <div
      className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-2 sm:p-4"
      onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); return false; }}
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); }
      }}
      onDragStart={(e) => e.preventDefault()}
      onDrop={(e) => e.preventDefault()}
      onSelectStart={(e) => e.preventDefault()}
      onCopy={(e) => e.preventDefault()}
      tabIndex={-1}
      data-pdf-modal="true"
    >
      <div
        className="bg-white rounded-lg w-full max-w-6xl h-[98vh] sm:h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); return false; }}
        onMouseDown={(e) => { if (e.button === 2) e.preventDefault(); }}
        onDragStart={(e) => e.preventDefault()}
        onDrop={(e) => e.preventDefault()}
        onSelectStart={(e) => e.preventDefault()}
        onCopy={(e) => e.preventDefault()}
        style={{
          userSelect: 'none',
          WebkitUserSelect: 'none',
          MozUserSelect: 'none',
          msUserSelect: 'none',
          WebkitTouchCallout: 'none',
          WebkitUserDrag: 'none',
          KhtmlUserSelect: 'none',
          pointerEvents: 'auto'
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-3 sm:p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex-shrink-0 flex items-center justify-center">
              <FileText className="w-5 h-5 text-red-600" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900 truncate">
                {pdfTitle || 'PDF Document'}
              </h2>
              {numPages && (
                <p className="text-xs sm:text-sm text-gray-500">
                  Page {pageNumber} of {numPages}
                </p>
              )}
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* PDF Viewer */}
        <div
          className="flex-1 overflow-auto bg-gray-100 p-2 sm:p-4"
          onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); return false; }}
          onSelectStart={(e) => e.preventDefault()}
          onCopy={(e) => e.preventDefault()}
          style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
        >
          {isLoading && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Loader2 className="w-12 h-12 animate-spin text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Loading PDF...</p>
              </div>
            </div>
          )}

          {hasError ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center max-w-md">
                <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">Unable to display PDF</h3>
                <p className="text-gray-600 mb-4">{errorMessage}</p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <Document
                file={resolvedPdfUrl}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
                loading={
                  <div className="flex items-center justify-center h-full min-h-[600px]">
                    <div className="text-center">
                      <Loader2 className="w-12 h-12 animate-spin text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">Loading PDF...</p>
                    </div>
                  </div>
                }
                onContextMenu={(e) => { e.preventDefault(); return false; }}
              >
                <Page
                  pageNumber={pageNumber}
                  scale={scale}
                  renderTextLayer={false}
                  renderAnnotationLayer={false}
                  onContextMenu={(e) => { e.preventDefault(); return false; }}
                />
              </Document>
            </div>
          )}
        </div>

        {/* Controls Bar */}
        {numPages && !hasError && (
          <div className="flex flex-row items-center justify-between p-2 sm:p-4 border-t border-gray-200 bg-white gap-2">
            {/* Zoom Controls */}
            <div className="flex items-center space-x-1 sm:space-x-2">
              <button
                onClick={zoomOut}
                className="p-1.5 sm:p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <span className="text-[10px] sm:text-sm text-gray-600 min-w-[30px] sm:min-w-[45px] text-center font-medium">
                {Math.round(scale * 100)}%
              </span>
              <button
                onClick={zoomIn}
                className="p-1.5 sm:p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Navigation Controls */}
            <div className="flex items-center space-x-1 sm:space-x-3">
              <button
                onClick={goToPrevPage}
                disabled={pageNumber <= 1}
                className="flex items-center justify-center p-2 sm:px-4 sm:py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title="Previous Page"
              >
                <ChevronLeft className="w-5 h-5" />
                <span className="hidden sm:inline ml-1 font-medium">Previous</span>
              </button>

              <span className="text-[10px] sm:text-sm text-gray-600 font-bold min-w-[50px] sm:min-w-[80px] text-center">
                {pageNumber} / {numPages}
              </span>

              <button
                onClick={goToNextPage}
                disabled={pageNumber >= numPages}
                className="flex items-center justify-center p-2 sm:px-4 sm:py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title="Next Page"
              >
                <span className="hidden sm:inline mr-1 font-medium">Next</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PDFViewerModal;
