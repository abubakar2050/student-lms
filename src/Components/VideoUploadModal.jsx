import React, { useState, useRef } from 'react';
import { X, Upload, Video, AlertCircle, CheckCircle, FileVideo, Link, Clock } from 'lucide-react';
import liveSessionService from '../services/liveSessionService';
import liveSessionVideoService from '../services/liveSessionVideoService';
import { toast } from 'react-toastify';

const VideoUploadModal = ({ isOpen, onClose, liveSessionId, lectureId, onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSpeed, setUploadSpeed] = useState('0 KB/s');
  const [uploadStatus, setUploadStatus] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [recordingDuration, setRecordingDuration] = useState('');
  const [uploadMethod, setUploadMethod] = useState('url'); // 'url' or 'file'
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (uploadMethod === 'url' && !videoUrl.trim()) {
      toast.error('Please enter a video URL');
      return;
    }

    if (uploadMethod === 'file' && !selectedFile) {
      toast.error('Please select a video file');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);
      setUploadSpeed('0 KB/s');
      setUploadStatus('');

      let response;

      if (uploadMethod === 'url') {
        // Simulate progress for URL upload
        setUploadStatus('Processing video URL...');
        const progressInterval = setInterval(() => {
          setUploadProgress(prev => {
            if (prev >= 90) {
              clearInterval(progressInterval);
              return 90;
            }
            return prev + 10;
          });
        }, 200);

        response = await liveSessionVideoService.uploadRecording(liveSessionId, lectureId, {
          recordedVideoUrl: videoUrl,
          recordingDuration: parseInt(recordingDuration) || 0
        });

        clearInterval(progressInterval);
        setUploadProgress(100);
        setUploadStatus('Video URL processed successfully!');
      } else {
        // File upload with progress tracking
        setUploadStatus('Preparing upload...');
        
        response = await liveSessionVideoService.uploadVideo(
          liveSessionId, 
          lectureId, 
          selectedFile,
          (progressData) => {
            console.log('📊 Upload progress:', progressData);
            setUploadProgress(progressData.percentage);
            setUploadSpeed(progressData.speed);
            setUploadStatus(`Uploading... ${progressData.percentage}% (${progressData.speed})`);
          }
        );
        
        setUploadStatus('Video uploaded successfully!');
      }

      if (response.success) {
        toast.success('Video uploaded successfully!');
        onUploadSuccess && onUploadSuccess();
        onClose();
        // Reset form
        resetForm();
      } else {
        toast.error(response.message || 'Failed to upload video');
      }
    } catch (error) {
      console.error('Error uploading video:', error);
      toast.error(error.message || 'Failed to upload video');
      setUploadStatus('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelect = (file) => {
    if (file && file.type.startsWith('video/')) {
      setSelectedFile(file);
    } else {
      toast.error('Please select a valid video file');
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    handleFileSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const resetForm = () => {
    setVideoUrl('');
    setRecordingDuration('');
    setSelectedFile(null);
    setUploadProgress(0);
    setUploadSpeed('0 KB/s');
    setUploadStatus('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600/50 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Upload Recorded Lecture</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Upload Method Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Method
            </label>
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => setUploadMethod('url')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${
                  uploadMethod === 'url'
                    ? 'bg-blue-50 border-blue-200 text-blue-800'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Link className="h-4 w-4" />
                <span>Video URL</span>
              </button>
              <button
                type="button"
                onClick={() => setUploadMethod('file')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${
                  uploadMethod === 'file'
                    ? 'bg-blue-50 border-blue-200 text-blue-800'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <FileVideo className="h-4 w-4" />
                <span>Upload File</span>
              </button>
            </div>
          </div>

          {/* URL Upload Method */}
          {uploadMethod === 'url' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Video URL
                </label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://example.com/video.mp4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required={uploadMethod === 'url'}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter the URL of your recorded video (YouTube, Vimeo, or direct video file)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  value={recordingDuration}
                  onChange={(e) => setRecordingDuration(e.target.value)}
                  placeholder="60"
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

          {/* File Upload Method */}
          {uploadMethod === 'file' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Video File
              </label>
              <div
                className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                  isDragOver
                    ? 'border-blue-400 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
              >
                {selectedFile ? (
                  <div className="space-y-2">
                    <Video className="h-8 w-8 text-green-600 mx-auto" />
                    <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                    <p className="text-xs text-gray-500">{formatFileSize(selectedFile.size)}</p>
                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="h-8 w-8 text-gray-400 mx-auto" />
                    <p className="text-sm text-gray-600">
                      Drag and drop your video file here, or{' '}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        browse
                      </button>
                    </p>
                    <p className="text-xs text-gray-500">
                      Supports MP4, AVI, MOV, WMV, WebM, MKV (Max 2GB)
                    </p>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={handleFileInputChange}
                className="hidden"
              />
            </div>
          )}

          {uploading && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <span className="text-sm text-gray-600">{uploadStatus || 'Uploading...'}</span>
                </div>
                {uploadMethod === 'file' && (
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <Clock className="h-4 w-4" />
                    <span>{uploadSpeed}</span>
                  </div>
                )}
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-blue-600 h-3 rounded-full transition-all duration-300 flex items-center justify-end pr-2"
                  style={{ width: `${uploadProgress}%` }}
                >
                  <span className="text-xs text-white font-medium">{uploadProgress}%</span>
                </div>
              </div>
              
              {uploadMethod === 'file' && selectedFile && (
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{formatFileSize(selectedFile.size)}</span>
                  <span>{uploadProgress}% complete</span>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              disabled={uploading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading || (uploadMethod === 'url' && !videoUrl.trim()) || (uploadMethod === 'file' && !selectedFile)}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              <Upload className="h-4 w-4" />
              <span>{uploading ? 'Uploading...' : `Upload ${uploadMethod === 'url' ? 'Recording' : 'Video'}`}</span>
            </button>
          </div>
        </form>

        <div className="mt-4 p-3 bg-blue-50 rounded-md">
          <div className="flex items-start space-x-2">
            <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5" />
            <div className="text-xs text-blue-800">
              <p className="font-medium">Upload Options:</p>
              <ul className="mt-1 space-y-1">
                {uploadMethod === 'url' ? (
                  <>
                    <li>• YouTube videos (use share URL)</li>
                    <li>• Vimeo videos (use share URL)</li>
                    <li>• Direct video file URLs (.mp4, .webm, etc.)</li>
                    <li>• Cloud storage links (Google Drive, Dropbox, etc.)</li>
                  </>
                ) : (
                  <>
                    <li>• Direct file upload to secure cloud storage</li>
                    <li>• Supports MP4, AVI, MOV, WMV, WebM, MKV</li>
                    <li>• Maximum file size: 2GB</li>
                    <li>• Videos are automatically processed and optimized</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoUploadModal;
