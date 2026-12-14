/**
 * Backend S3 Upload Service
 * 
 * This service uploads videos to S3 via the backend proxy route,
 * which bypasses CORS issues entirely.
 */

class BackendS3Service {
  constructor() {
    this.apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    this.maxFileSize = 2 * 1024 * 1024 * 1024; // 2GB
    this.allowedMimeTypes = [
      'video/mp4',
      'video/avi',
      'video/quicktime',
      'video/x-msvideo',
      'video/x-ms-wmv',
      'video/webm',
      'video/x-matroska',
      'application/x-matroska',
      'video/x-matroska',
      'application/octet-stream' // Fallback for some MKV files
    ];
    this.allowedExtensions = ['.mp4', '.avi', '.mov', '.wmv', '.webm', '.mkv'];
  }

  // Validate video file
  validateVideoFile(file) {
    if (!file) {
      throw new Error('No file provided');
    }

    // Check file size
    if (file.size > this.maxFileSize) {
      throw new Error(`File size exceeds maximum limit of ${this.formatFileSize(this.maxFileSize)}`);
    }

    // Check MIME type
    const isValidMimeType = this.allowedMimeTypes.includes(file.type);
    const fileExtension = this.getFileExtension(file.name);
    const isValidExtension = this.allowedExtensions.includes(fileExtension);

    if (!isValidMimeType && !isValidExtension) {
      throw new Error(`Invalid file type. Please select a video file (MP4, AVI, MOV, WMV, WebM, MKV). Detected type: ${file.type || 'unknown'}`);
    }

    return true;
  }

  // Get file extension
  getFileExtension(filename) {
    return filename.toLowerCase().substring(filename.lastIndexOf('.'));
  }

  // Format file size
  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Upload video via backend proxy
  async uploadVideo(file, metadata, onProgress = null) {
    try {
      console.log('=== BACKEND S3 UPLOAD START ===');
      console.log('File details:', {
        name: file.name,
        size: this.formatFileSize(file.size),
        type: file.type
      });
      console.log('Metadata:', metadata);

      // Validate file
      this.validateVideoFile(file);

      // Create FormData
      const formData = new FormData();
      formData.append('video', file);
      formData.append('title', metadata.title);
      formData.append('description', metadata.description || '');
      formData.append('courseId', metadata.courseId);
      formData.append('chapterId', metadata.chapterId);

      console.log('Uploading via backend proxy...');

      // Upload with progress tracking
      const response = await this.uploadWithProgress(formData, onProgress);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Upload failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('Backend S3 upload successful:', result);

      return {
        success: true,
        data: result.data,
        message: result.message
      };

    } catch (error) {
      console.error('Backend S3 upload error:', error);
      throw error;
    }
  }

  // Upload with progress tracking
  async uploadWithProgress(formData, onProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      // Track upload progress
      if (onProgress) {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const percentComplete = Math.round((event.loaded / event.total) * 100);
            onProgress({
              loaded: event.loaded,
              total: event.total,
              percentage: percentComplete,
              speed: this.calculateUploadSpeed(event.loaded, event.timeStamp)
            });
          }
        });
      }

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          console.log('Backend S3 upload successful');
          resolve(xhr);
        } else {
          console.error('Backend S3 upload failed:', xhr.status, xhr.statusText);
          reject(new Error(`Upload failed: ${xhr.status} ${xhr.statusText}`));
        }
      });

      xhr.addEventListener('error', () => {
        console.error('Backend S3 upload error');
        reject(new Error('Upload failed due to network error'));
      });

      xhr.addEventListener('timeout', () => {
        console.error('Backend S3 upload timeout');
        reject(new Error('Upload timeout'));
      });

      // Set timeout for large files (30 minutes)
      xhr.timeout = 30 * 60 * 1000;

      // Get auth token
      const token = localStorage.getItem('token');
      if (!token) {
        reject(new Error('Authentication token not found'));
        return;
      }

      // Upload to backend proxy
      xhr.open('POST', `${this.apiUrl}/videos/upload-to-s3`);
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.send(formData);
    });
  }

  // Calculate upload speed
  calculateUploadSpeed(loaded, timeStamp) {
    if (!this.startTime) {
      this.startTime = timeStamp;
      this.startLoaded = 0;
    }

    const elapsed = (timeStamp - this.startTime) / 1000; // seconds
    const uploaded = loaded - this.startLoaded;
    
    if (elapsed > 0) {
      const speed = uploaded / elapsed; // bytes per second
      return this.formatFileSize(speed) + '/s';
    }
    
    return '0 B/s';
  }

  // Reset upload tracking
  resetUploadTracking() {
    this.startTime = null;
    this.startLoaded = 0;
  }

  // Cancel ongoing upload
  cancelUpload() {
    console.log('Backend S3 upload cancellation requested');
    // Note: XMLHttpRequest cancellation is handled by the browser
  }
}

export default new BackendS3Service();

