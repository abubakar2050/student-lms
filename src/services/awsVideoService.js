import apiService from './api';

class AWSVideoService {
  constructor() {
    this.awsUploadUrl = 'http://13.60.206.149:5000/upload-media';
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
      'video/x-matroska', // Alternative MIME type for MKV
      'application/octet-stream', // Some systems report MKV as this
      'application/x-matroska', // Another MKV MIME type
      'video/x-matroska' // Yet another MKV MIME type
    ];

    const allowedExtensions = ['.mp4', '.avi', '.mov', '.wmv', '.webm', '.mkv'];

    if (!file) {
      throw new Error('No file selected');
    }

    // Check MIME type first
    const isValidMimeType = allowedTypes.includes(file.type);

    // Check file extension as fallback (for cases where MIME type is incorrect)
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

  // Upload video to AWS with progress tracking and retry logic
  async uploadVideoToAWS(file, onProgress = null, onChunkProgress = null, retryCount = 0) {
    try {
      this.validateVideoFile(file);

      console.log('Starting AWS upload:', {
        filename: file.name,
        size: this.formatFileSize(file.size),
        type: file.type,
        retryCount
      });

      const formData = new FormData();
      formData.append('media', file);

      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        // Set timeout for large files (30 minutes)
        xhr.timeout = 30 * 60 * 1000;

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
          try {
            console.log('=== AWS UPLOAD RESPONSE DEBUG ===');
            console.log('Status:', xhr.status);
            console.log('Status Text:', xhr.statusText);
            console.log('Response Headers:', xhr.getAllResponseHeaders());
            console.log('Response Text:', xhr.responseText);
            console.log('Response Type:', xhr.responseType);
            console.log('================================');

            let response;
            try {
              response = JSON.parse(xhr.responseText);
              console.log('Parsed JSON response:', response);
            } catch (parseError) {
              console.error('Failed to parse JSON response:', parseError);
              console.error('Raw response text:', xhr.responseText);

              // Check for specific server errors
              if (xhr.responseText.includes('ENOSPC: no space left on device')) {
                console.error('Server storage error detected');
                reject(new Error('Server storage is full. Please contact the administrator or try again later.'));
                return;
              } else if (xhr.responseText.includes('Error:')) {
                // Extract error message from HTML response
                const errorMatch = xhr.responseText.match(/<pre>(.*?)<\/pre>/);
                if (errorMatch) {
                  console.error('Extracted error from HTML:', errorMatch[1]);
                  reject(new Error(`Server error: ${errorMatch[1]}`));
                  return;
                }
              }

              // Log the full response for debugging
              console.error('Full server response:', {
                status: xhr.status,
                statusText: xhr.statusText,
                responseText: xhr.responseText,
                headers: xhr.getAllResponseHeaders()
              });

              reject(new Error(`Invalid response from server (Status: ${xhr.status}). Response: ${xhr.responseText.substring(0, 200)}...`));
              return;
            }

            if (xhr.status >= 200 && xhr.status < 300) {
              console.log('AWS upload successful:', response);
              resolve(response);
            } else {
              console.error('AWS upload failed with status:', xhr.status);
              console.error('Error response:', response);
              reject(new Error(response?.message || `Upload failed with status ${xhr.status}: ${xhr.statusText}`));
            }
          } catch (error) {
            console.error('Error processing upload response:', error);
            console.error('Error stack:', error.stack);
            reject(new Error(`Failed to process upload response: ${error.message}`));
          }
        });

        xhr.addEventListener('error', (error) => {
          console.error('=== NETWORK ERROR DEBUG ===');
          console.error('Network error during AWS upload:', error);
          console.error('XHR ready state:', xhr.readyState);
          console.error('XHR status:', xhr.status);
          console.error('XHR status text:', xhr.statusText);
          console.error('XHR response text:', xhr.responseText);
          console.error('Retry count:', retryCount);
          console.error('============================');

          // Retry logic for network errors
          if (retryCount < this.maxRetries) {
            console.log(`Retrying upload (attempt ${retryCount + 1}/${this.maxRetries})...`);
            setTimeout(() => {
              this.uploadVideoToAWS(file, onProgress, onChunkProgress, retryCount + 1)
                .then(resolve)
                .catch(reject);
            }, Math.pow(2, retryCount) * 1000); // Exponential backoff
          } else {
            reject(new Error(`Network error during upload after ${this.maxRetries} retries. Please check your connection and try again.`));
          }
        });

        xhr.addEventListener('timeout', () => {
          console.error('=== TIMEOUT ERROR DEBUG ===');
          console.error('AWS upload timeout');
          console.error('XHR ready state:', xhr.readyState);
          console.error('XHR status:', xhr.status);
          console.error('XHR status text:', xhr.statusText);
          console.error('XHR response text:', xhr.responseText);
          console.error('Retry count:', retryCount);
          console.error('File size:', file.size);
          console.error('File name:', file.name);
          console.error('============================');

          // Retry logic for timeout errors
          if (retryCount < this.maxRetries) {
            console.log(`Retrying upload due to timeout (attempt ${retryCount + 1}/${this.maxRetries})...`);
            setTimeout(() => {
              this.uploadVideoToAWS(file, onProgress, onChunkProgress, retryCount + 1)
                .then(resolve)
                .catch(reject);
            }, Math.pow(2, retryCount) * 1000); // Exponential backoff
          } else {
            reject(new Error(`Upload timeout after ${this.maxRetries} retries. The file might be too large or connection is slow.`));
          }
        });

        xhr.addEventListener('abort', () => {
          console.log('AWS upload aborted');
          reject(new Error('Upload was cancelled'));
        });

        xhr.open('POST', this.awsUploadUrl);

        // Don't set Content-Type header, let browser set it with boundary for FormData
        xhr.send(formData);
      });
    } catch (error) {
      console.error('AWS video upload error:', error);
      throw error;
    }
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
      return uploaded / elapsed; // bytes per second
    }
    return 0;
  }

  // Reset upload tracking
  resetUploadTracking() {
    this.startTime = null;
    this.startLoaded = 0;
  }

  // Create video record in our database after AWS upload
  async createVideoRecord(awsResponse, metadata) {
    try {
      console.log('AWS Response received:', awsResponse);

      // Handle different possible AWS response structures
      const videoUrl = awsResponse.viewURL || awsResponse.url || awsResponse.videoUrl || awsResponse.video_url || awsResponse.mediaUrl;
      const publicId = awsResponse.publicId || awsResponse.fileId || awsResponse.id || awsResponse.public_id;

      if (!videoUrl) {
        throw new Error('No video URL received from AWS upload');
      }

      const videoData = {
        title: metadata.title,
        description: metadata.description || '',
        courseId: metadata.courseId,
        partId: metadata.partId, // Added partId
        topicId: metadata.topicId, // Added topicId
        chapterId: metadata.chapterId,
        videoUrl: videoUrl,
        cloudinaryUrl: videoUrl,
        cloudinaryPublicId: publicId || `aws_${Date.now()}`,
        duration: awsResponse.duration || 0,
        fileSize: awsResponse.fileSize || awsResponse.size || metadata.fileSize,
        format: awsResponse.format || metadata.format,
        thumbnailUrl: awsResponse.thumbnailUrl || awsResponse.thumbnail_url || null,
        metadata: {
          width: awsResponse.width || null,
          height: awsResponse.height || null,
          bitRate: awsResponse.bitRate || awsResponse.bit_rate || null,
          frameRate: awsResponse.frameRate || awsResponse.frame_rate || null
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
      console.error('AWS Response was:', awsResponse);
      console.error('Metadata was:', metadata);
      throw error;
    }
  }

  // Complete upload process: AWS upload + database record
  async uploadVideo(file, metadata, onProgress = null) {
    try {
      console.log('=== UPLOAD PROCESS START ===');
      console.log('File details:', {
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.lastModified
      });
      console.log('Metadata:', metadata);
      console.log('============================');

      this.resetUploadTracking();

      // Step 1: Upload to AWS
      console.log('Step 1: Uploading to AWS...');
      const awsResponse = await this.uploadVideoToAWS(file, onProgress);
      console.log('Step 1 completed successfully:', awsResponse);

      // Step 2: Create database record
      console.log('Step 2: Creating database record...');
      const dbResponse = await this.createVideoRecord(awsResponse, {
        ...metadata,
        fileSize: file.size,
        format: this.getFileExtension(file.name)
      });
      console.log('Step 2 completed successfully:', dbResponse);

      console.log('=== UPLOAD PROCESS COMPLETE ===');
      return {
        success: true,
        data: dbResponse.data,
        awsResponse,
        message: 'Video uploaded successfully'
      };
    } catch (error) {
      console.error('=== UPLOAD PROCESS ERROR ===');
      console.error('Complete upload process error:', error);
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      console.error('============================');
      throw error;
    }
  }

  // Cancel ongoing upload
  cancelUpload() {
    // This would need to be implemented with a reference to the current XHR
    // For now, we'll just log it
    console.log('Upload cancellation requested');
  }
}

export default new AWSVideoService();
