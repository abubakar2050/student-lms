import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import apiService from './api';

class LiveSessionVideoService {
  constructor() {
    // S3 Configuration - using environment variables
    this.s3Config = {
      region: import.meta.env.VITE_AWS_REGION || 'eu-north-1',
      credentials: {
        accessKeyId: import.meta.env.VITE_AWS_ACCESS_KEY_ID,
        secretAccessKey: import.meta.env.VITE_AWS_SECRET_ACCESS_KEY
      }
    };
    
    this.bucketName = import.meta.env.VITE_S3_BUCKET_NAME || 'rahmafit-storage';
    
    // Check if credentials are available
    if (!this.s3Config.credentials.accessKeyId || !this.s3Config.credentials.secretAccessKey) {
      console.warn('AWS credentials not found. Please set VITE_AWS_ACCESS_KEY_ID and VITE_AWS_SECRET_ACCESS_KEY in your .env file');
    }
    
    this.s3Client = new S3Client(this.s3Config);
    
    this.uploadTracking = {
      startTime: null,
      lastLoaded: 0,
      lastTime: null
    };
  }

  // Reset upload tracking for new upload
  resetUploadTracking() {
    this.uploadTracking = {
      startTime: null,
      lastLoaded: 0,
      lastTime: null
    };
  }

  // Calculate upload speed
  calculateUploadSpeed(loaded, timeStamp) {
    const now = timeStamp || Date.now();
    
    if (!this.uploadTracking.startTime) {
      this.uploadTracking.startTime = now;
      this.uploadTracking.lastLoaded = loaded;
      this.uploadTracking.lastTime = now;
      return '0 KB/s';
    }

    const timeDiff = (now - this.uploadTracking.lastTime) / 1000; // seconds
    const loadedDiff = loaded - this.uploadTracking.lastLoaded; // bytes

    if (timeDiff < 0.5) return this.formatSpeed(0); // Don't update too frequently

    const speed = loadedDiff / timeDiff; // bytes per second
    this.uploadTracking.lastLoaded = loaded;
    this.uploadTracking.lastTime = now;

    return this.formatSpeed(speed);
  }

  // Format speed in human readable format
  formatSpeed(bytesPerSecond) {
    if (bytesPerSecond === 0) return '0 KB/s';
    
    const k = 1024;
    const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
    const i = Math.floor(Math.log(bytesPerSecond) / Math.log(k));
    
    return parseFloat((bytesPerSecond / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  // Format file size
  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Validate video file before upload
  validateVideoFile(file) {
    const maxSize = 2 * 1024 * 1024 * 1024; // 2GB
    const allowedTypes = [
      'video/mp4', 
      'video/avi', 
      'video/mov', 
      'video/wmv', 
      'video/webm', 
      'video/mkv',
      'video/quicktime',
      'video/x-msvideo',
      'video/x-matroska',
      'application/octet-stream',
      'application/x-matroska',
      'video/x-matroska'
    ];
    
    const allowedExtensions = ['.mp4', '.avi', '.mov', '.wmv', '.webm', '.mkv'];
    
    if (!file) {
      throw new Error('No file selected');
    }
    
    // Check MIME type first
    const isValidMimeType = allowedTypes.includes(file.type);
    
    // Check file extension as fallback
    const fileExtension = this.getFileExtension(file.name).toLowerCase();
    const isValidExtension = allowedExtensions.includes(`.${fileExtension}`);
    
    // Allow if either MIME type or extension is valid
    if (!isValidMimeType && !isValidExtension) {
      console.log('File validation failed:', {
        fileName: file.name,
        fileType: file.type,
        fileExtension: fileExtension,
        allowedTypes: allowedTypes,
        allowedExtensions: allowedExtensions
      });
      throw new Error('Invalid file type. Please select a video file (MP4, AVI, MOV, WMV, WebM, MKV).');
    }
    
    if (file.size > maxSize) {
      throw new Error('File too large. Maximum size is 2GB.');
    }
    
    return true;
  }

  // Get file extension from filename
  getFileExtension(filename) {
    return filename.split('.').pop().toLowerCase();
  }

  // Generate unique file key for S3
  generateFileKey(filename, liveSessionId, lectureId) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const randomId = Math.random().toString(36).substr(2, 9);
    const extension = this.getFileExtension(filename);
    return `live-sessions/${liveSessionId}/${lectureId}/${timestamp}-${randomId}-${filename.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
  }

  // Generate presigned URL for upload
  async generatePresignedUrl(filename, contentType, liveSessionId, lectureId) {
    try {
      const fileKey = this.generateFileKey(filename, liveSessionId, lectureId);
      
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: fileKey,
        ContentType: contentType,
        Metadata: {
          originalName: filename,
          uploadDate: new Date().toISOString(),
          liveSessionId: liveSessionId,
          lectureId: lectureId
        }
      });

      const presignedUrl = await getSignedUrl(this.s3Client, command, { expiresIn: 3600 }); // 1 hour
      
      console.log('✅ Presigned URL generated:', { fileKey, presignedUrl: presignedUrl.substring(0, 100) + '...' });
      
      return { presignedUrl, fileKey };
    } catch (error) {
      console.error('❌ Error generating presigned URL:', error);
      throw error;
    }
  }

  // Upload using presigned URL with progress tracking
  async uploadWithPresignedUrl(presignedUrl, file, onProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      
      // Reset tracking for new upload
      this.resetUploadTracking();
      
      // Track upload progress
      if (onProgress) {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const percentComplete = Math.round((event.loaded / event.total) * 100);
            const speed = this.calculateUploadSpeed(event.loaded, event.timeStamp);
            
            console.log(`📊 Upload progress: ${percentComplete}% (${this.formatFileSize(event.loaded)}/${this.formatFileSize(event.total)}) - ${speed}`);
            
            onProgress({
              loaded: event.loaded,
              total: event.total,
              percentage: percentComplete,
              speed: speed
            });
          }
        });
      }

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          console.log('Presigned URL upload successful');
          resolve({ success: true });
        } else {
          console.error('Presigned URL upload failed:', xhr.status, xhr.statusText);
          reject(new Error(`Upload failed: ${xhr.status} ${xhr.statusText}`));
        }
      });

      xhr.addEventListener('error', () => {
        console.error('Presigned URL upload error');
        reject(new Error('Upload failed due to network error'));
      });

      xhr.addEventListener('timeout', () => {
        console.error('Presigned URL upload timeout');
        reject(new Error('Upload timeout'));
      });

      // Set timeout for large files (30 minutes)
      xhr.timeout = 30 * 60 * 1000;

      // Upload file using PUT request to presigned URL
      xhr.open('PUT', presignedUrl);
      xhr.setRequestHeader('Content-Type', file.type);
      
      // Send initial progress (0%)
      if (onProgress) {
        onProgress({
          loaded: 0,
          total: file.size,
          percentage: 0,
          speed: '0 KB/s'
        });
      }

      xhr.send(file);
    });
  }

  // Upload video with progress tracking (main method)
  async uploadVideo(liveSessionId, lectureId, file, onProgress = null) {
    try {
      this.validateVideoFile(file);
      
      console.log('Starting live session video upload:', {
        filename: file.name,
        size: this.formatFileSize(file.size),
        type: file.type,
        liveSessionId,
        lectureId
      });

      // Step 1: Generate presigned URL
      const { presignedUrl, fileKey } = await this.generatePresignedUrl(
        file.name, 
        file.type, 
        liveSessionId, 
        lectureId
      );

      // Step 2: Upload to S3 using presigned URL
      await this.uploadWithPresignedUrl(presignedUrl, file, onProgress);

      // Step 3: Save video record to database using existing endpoint
      const videoUrl = `https://${this.bucketName}.s3.${this.s3Config.region}.amazonaws.com/${fileKey}`;
      
      const response = await apiService.post(
        `/admin/live-sessions/${liveSessionId}/lectures/${lectureId}/upload-recording`,
        {
          recordedVideoUrl: videoUrl,
          recordedVideoKey: fileKey,
          recordingDuration: 0 // Will be updated if we can determine it
        }
      );

      console.log('✅ Live session video upload completed successfully');
      return response;

    } catch (error) {
      console.error('❌ Live session video upload error:', error);
      throw error;
    }
  }

  // Upload recording URL (no progress needed)
  async uploadRecording(liveSessionId, lectureId, recordingData) {
    try {
      console.log('Uploading live session recording URL:', {
        liveSessionId,
        lectureId,
        recordingData
      });

      const response = await apiService.post(
        `/admin/live-sessions/${liveSessionId}/lectures/${lectureId}/upload-recording`,
        recordingData
      );

      console.log('✅ Live session recording URL uploaded successfully:', response);
      return response;

    } catch (error) {
      console.error('❌ Error uploading live session recording URL:', error);
      throw error;
    }
  }

  // Get upload status (for future use)
  getUploadStatus() {
    return {
      isUploading: this.uploadTracking.startTime !== null,
      startTime: this.uploadTracking.startTime,
      lastLoaded: this.uploadTracking.lastLoaded,
      lastTime: this.uploadTracking.lastTime
    };
  }
}

// Create and export singleton instance
const liveSessionVideoService = new LiveSessionVideoService();
export default liveSessionVideoService;
