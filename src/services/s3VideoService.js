import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import apiService from './api';

class S3VideoService {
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
    this.chunkSize = 5 * 1024 * 1024; // 5MB chunks for large files
    this.maxRetries = 3;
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

  // Format file size for display
  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Get file extension from filename
  getFileExtension(filename) {
    return filename.split('.').pop().toLowerCase();
  }

  // Generate unique file key for S3
  generateFileKey(filename) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const randomId = Math.random().toString(36).substr(2, 9);
    const extension = this.getFileExtension(filename);
    return `videos/${timestamp}-${randomId}-${filename.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
  }

  // Upload file using presigned URL (CORS-friendly approach)
  async uploadToS3(file, onProgress = null) {
    try {
      this.validateVideoFile(file);

      console.log('=== S3 PRESIGNED URL UPLOAD START ===');
      console.log('File details:', {
        name: file.name,
        size: this.formatFileSize(file.size),
        type: file.type
      });

      const fileKey = this.generateFileKey(file.name);
      console.log('S3 file key:', fileKey);

      // Generate presigned URL
      console.log('Generating presigned URL...');
      const presignedData = await this.generatePresignedUrl(file.name, file.type);
      console.log('Presigned URL generated:', presignedData.presignedUrl);

      // Upload using presigned URL with progress tracking
      const uploadResult = await this.uploadWithPresignedUrl(presignedData.presignedUrl, file, onProgress);

      console.log('S3 upload successful via presigned URL');

      // Generate the public URL
      const videoUrl = `https://${this.bucketName}.s3.${this.s3Config.region}.amazonaws.com/${presignedData.fileKey}`;

      console.log('Generated video URL:', videoUrl);
      console.log('=== S3 PRESIGNED URL UPLOAD COMPLETE ===');

      return {
        success: true,
        url: videoUrl,
        key: presignedData.fileKey,
        bucket: this.bucketName,
        region: this.s3Config.region,
        fileSize: file.size,
        contentType: file.type
      };

    } catch (error) {
      console.error('S3 upload error:', error);
      throw error;
    }
  }

  // Upload with progress tracking
  async uploadWithProgress(command, file, onProgress) {
    return new Promise((resolve, reject) => {
      // Start progress tracking
      if (onProgress) {
        onProgress({
          loaded: 0,
          total: file.size,
          percentage: 0,
          speed: 0
        });
      }

      // Upload to S3
      this.s3Client.send(command)
        .then((result) => {
          console.log('S3 upload completed successfully');

          // Complete progress
          if (onProgress) {
            onProgress({
              loaded: file.size,
              total: file.size,
              percentage: 100,
              speed: 0
            });
          }
          resolve(result);
        })
        .catch((error) => {
          console.error('S3 upload failed:', error);
          reject(error);
        });
    });
  }

  // Create video record in our database after S3 upload
  // Validate image file
  validateImageFile(file) {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif'
    ];

    if (!file) {
      throw new Error('No file selected');
    }

    if (!allowedTypes.includes(file.type)) {
      throw new Error('Invalid file type. Please select an image (JPEG, PNG, WEBP, GIF).');
    }

    if (file.size > maxSize) {
      throw new Error('File too large. Maximum size is 5MB.');
    }
    return true;
  }

  // Upload thumbnail
  async uploadThumbnail(file) {
    try {
      this.validateImageFile(file);
      console.log('Uploading thumbnail...');
      const fileKey = `thumbnails/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

      const presignedData = await this.generatePresignedUrl(file.name, file.type, fileKey);
      await this.uploadWithPresignedUrl(presignedData.presignedUrl, file);

      const url = `https://${this.bucketName}.s3.${this.s3Config.region}.amazonaws.com/${fileKey}`;
      return url;
    } catch (error) {
      console.error('Thumbnail upload error:', error);
      throw error;
    }
  }

  async createVideoRecord(s3Response, metadata) {
    try {
      console.log('Creating video record with S3 response:', s3Response);

      const videoData = {
        title: metadata.title,
        description: metadata.description || '',
        courseId: metadata.courseId,
        partId: metadata.partId,
        topicId: metadata.topicId,
        chapterId: metadata.chapterId,
        videoUrl: s3Response.url,
        cloudinaryUrl: s3Response.url,
        cloudinaryPublicId: s3Response.key,
        duration: 0,
        fileSize: s3Response.fileSize,
        format: this.getFileExtension(metadata.originalFileName || 'video.mp4'),
        thumbnailUrl: metadata.thumbnailUrl || null,
        metadata: {
          s3Key: s3Response.key,
          s3Bucket: s3Response.bucket,
          s3Region: s3Response.region,
          contentType: s3Response.contentType
        }
      };

      console.log('Creating video record with data:', videoData);

      // Validate required fields before sending
      if (!videoData.title || !videoData.courseId || !videoData.partId || !videoData.chapterId || !videoData.videoUrl) {
        throw new Error(`Missing required fields: title=${!!videoData.title}, courseId=${!!videoData.courseId}, partId=${!!videoData.partId}, chapterId=${!!videoData.chapterId}, videoUrl=${!!videoData.videoUrl}`);
      }

      const response = await apiService.post('/videos/create-from-aws', videoData);
      return response;
    } catch (error) {
      console.error('Error creating video record:', error);
      console.error('S3 Response was:', s3Response);
      console.error('Metadata was:', metadata);
      throw error;
    }
  }

  // Complete upload process: S3 upload + database record
  async uploadVideo(file, metadata, onProgress = null) {
    try {
      console.log('=== S3 UPLOAD PROCESS START ===');
      console.log('File details:', {
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.lastModified
      });
      console.log('Metadata:', metadata);
      console.log('===============================');

      // Step 1: Upload to S3
      console.log('Step 1: Uploading to S3...');
      const s3Response = await this.uploadToS3(file, onProgress);
      console.log('Step 1 completed successfully:', s3Response);

      // Step 2: Create database record
      console.log('Step 2: Creating database record...');
      const dbResponse = await this.createVideoRecord(s3Response, {
        ...metadata,
        originalFileName: file.name
      });
      console.log('Step 2 completed successfully:', dbResponse);

      console.log('=== S3 UPLOAD PROCESS COMPLETE ===');
      return {
        success: true,
        data: dbResponse.data,
        s3Response,
        message: 'Video uploaded successfully to S3'
      };
    } catch (error) {
      console.error('=== S3 UPLOAD PROCESS ERROR ===');
      console.error('Complete S3 upload process error:', error);
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      console.error('================================');
      throw error;
    }
  }

  // Generate presigned URL for direct browser upload
  async generatePresignedUrl(filename, contentType, customKey = null) {
    try {
      const fileKey = customKey || this.generateFileKey(filename);

      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: fileKey,
        ContentType: contentType
      });

      const presignedUrl = await getSignedUrl(this.s3Client, command, { expiresIn: 3600 }); // 1 hour

      return {
        presignedUrl,
        fileKey,
        bucket: this.bucketName
      };
    } catch (error) {
      console.error('Error generating presigned URL:', error);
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
          speed: '0 B/s'
        });
      }

      xhr.send(file);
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
    console.log('S3 upload cancellation requested');
    // S3 uploads can't be easily cancelled once started
    // This would need to be implemented with AbortController for multipart uploads
  }
}

export default new S3VideoService();
