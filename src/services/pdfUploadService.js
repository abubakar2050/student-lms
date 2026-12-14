import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import apiService from './api';

class PDFUploadService {
  constructor() {
    this.apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    this.maxFileSize = 50 * 1024 * 1024; // 50MB limit for PDFs
    this.allowedMimeTypes = [
      'application/pdf',
      'application/x-pdf',
      'application/acrobat',
      'application/vnd.pdf',
      'text/pdf',
      'text/x-pdf'
    ];
    this.allowedExtensions = ['.pdf'];
    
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
  }

  // Validate PDF file
  validatePDFFile(file) {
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
      throw new Error(`Invalid file type. Please select a PDF file. Detected type: ${file.type || 'unknown'}`);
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

  // Upload PDF directly to S3 (same approach as video upload)
  async uploadPDF(file, courseId, title, onProgress = null) {
    try {
      console.log('=== PDF UPLOAD START ===');
      console.log('File details:', {
        name: file.name,
        size: this.formatFileSize(file.size),
        type: file.type
      });
      console.log('Course ID:', courseId);
      console.log('Title:', title);

      // Validate file
      this.validatePDFFile(file);

      // Step 1: Upload directly to AWS S3
      console.log('Step 1: Uploading directly to AWS S3...');
      const s3Response = await this.uploadToS3(file, courseId, onProgress);
      console.log('Step 1 completed successfully:', s3Response);

      // Step 2: Create database record
      console.log('Step 2: Creating database record...');
      const dbResponse = await this.createPDFRecord(s3Response, {
        courseId,
        title,
        fileSize: file.size,
        fileName: file.name
      });
      console.log('Step 2 completed successfully:', dbResponse);

      console.log('=== PDF UPLOAD COMPLETE ===');
      return {
        success: true,
        data: dbResponse.data,
        s3Response,
        message: 'PDF uploaded successfully'
      };

    } catch (error) {
      console.error('=== PDF UPLOAD ERROR ===');
      console.error('PDF upload error:', error);
      throw error;
    }
  }

  // Upload PDF to chapter
  async uploadChapterPDF(file, courseId, chapterId, title, onProgress = null) {
    try {
      console.log('=== CHAPTER PDF UPLOAD START ===');
      console.log('File details:', {
        name: file.name,
        size: this.formatFileSize(file.size),
        type: file.type
      });
      console.log('Course ID:', courseId);
      console.log('Chapter ID:', chapterId);
      console.log('Title:', title);

      // Validate file
      this.validatePDFFile(file);

      // Step 1: Upload directly to AWS S3
      console.log('Step 1: Uploading directly to AWS S3...');
      const s3Response = await this.uploadToS3(file, courseId, onProgress);
      console.log('Step 1 completed successfully:', s3Response);

      // Step 2: Create database record for chapter
      console.log('Step 2: Creating chapter PDF record...');
      const dbResponse = await this.createChapterPDFRecord(s3Response, {
        courseId,
        chapterId,
        title,
        fileSize: file.size,
        fileName: file.name
      });
      console.log('Step 2 completed successfully:', dbResponse);

      console.log('=== CHAPTER PDF UPLOAD COMPLETE ===');
      return {
        success: true,
        data: dbResponse.data,
        s3Response,
        message: 'PDF uploaded to chapter successfully'
      };

    } catch (error) {
      console.error('=== CHAPTER PDF UPLOAD ERROR ===');
      console.error('Chapter PDF upload error:', error);
      throw error;
    }
  }

  // Upload to S3 using presigned URL (same approach as video upload)
  async uploadToS3(file, courseId, onProgress = null) {
    try {
      console.log('Starting S3 PDF upload with presigned URL:', {
        filename: file.name,
        size: this.formatFileSize(file.size),
        type: file.type,
        courseId
      });

      // Generate unique file key
      const timestamp = Date.now();
      const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const fileKey = `course-pdfs/${courseId}/${timestamp}-${sanitizedFileName}`;

      console.log('S3 upload parameters:', {
        bucket: this.bucketName,
        key: fileKey,
        contentType: 'application/pdf'
      });

      // Generate presigned URL
      console.log('Generating presigned URL...');
      const presignedData = await this.generatePresignedUrl(fileKey, 'application/pdf');
      console.log('Presigned URL generated:', presignedData.presignedUrl);

      // Upload using presigned URL with progress tracking
      const uploadResult = await this.uploadWithPresignedUrl(presignedData.presignedUrl, file, onProgress);
      
      console.log('S3 upload successful via presigned URL');

      // Generate the public URL
      const pdfUrl = `https://${this.bucketName}.s3.${this.s3Config.region}.amazonaws.com/${fileKey}`;
      
      console.log('Generated PDF URL:', pdfUrl);

      return {
        success: true,
        url: pdfUrl,
        key: fileKey,
        bucket: this.bucketName,
        etag: uploadResult.etag,
        location: pdfUrl
      };

    } catch (error) {
      console.error('S3 PDF upload error:', error);
      throw new Error(`Failed to upload PDF to S3: ${error.message}`);
    }
  }

  // Generate presigned URL for direct browser upload
  async generatePresignedUrl(fileKey, contentType) {
    try {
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
      
      // Set timeout for large files (10 minutes)
      xhr.timeout = 10 * 60 * 1000;

      // Track upload progress
      if (onProgress) {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const percentComplete = Math.round((event.loaded / event.total) * 100);
            onProgress({
              loaded: event.loaded,
              total: event.total,
              percentage: percentComplete
            });
          }
        });
      }

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          console.log('Presigned URL upload successful');
          resolve({
            success: true,
            etag: xhr.getResponseHeader('ETag')
          });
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

      xhr.open('PUT', presignedUrl);
      xhr.setRequestHeader('Content-Type', file.type);
      xhr.send(file);
    });
  }

  // Create PDF record in database
  async createPDFRecord(s3Response, metadata) {
    try {
      console.log('S3 Response received:', s3Response);
      
      // Extract URL from S3 response
      const pdfUrl = s3Response.url || s3Response.location;
      const fileKey = s3Response.key;
      
      if (!pdfUrl) {
        throw new Error('No PDF URL received from S3 upload');
      }

      const pdfData = {
        title: metadata.title,
        url: pdfUrl,
        fileName: metadata.fileName,
        fileSize: metadata.fileSize,
        courseId: metadata.courseId,
        fileKey: fileKey
      };

      console.log('Creating PDF record with data:', pdfData);
      
      const response = await apiService.post('/courses/add-pdf', pdfData);
      return response;
    } catch (error) {
      console.error('Error creating PDF record:', error);
      throw error;
    }
  }

  // Create chapter PDF record in database
  async createChapterPDFRecord(s3Response, metadata) {
    try {
      console.log('S3 Response received for chapter PDF:', s3Response);
      
      // Extract URL from S3 response
      const pdfUrl = s3Response.url || s3Response.location;
      const fileKey = s3Response.key;
      
      if (!pdfUrl) {
        throw new Error('No PDF URL received from S3 upload');
      }

      const pdfData = {
        title: metadata.title,
        url: pdfUrl,
        fileName: metadata.fileName,
        fileSize: metadata.fileSize,
        chapterId: metadata.chapterId,
        fileKey: fileKey
      };

      console.log('Creating chapter PDF record with data:', pdfData);
      
      const response = await apiService.post('/chapters/add-pdf', pdfData);
      return response;
    } catch (error) {
      console.error('Error creating chapter PDF record:', error);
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

  // Delete PDF from course
  async deletePDF(courseId, pdfId) {
    try {
      const response = await apiService.delete(`/courses/${courseId}/pdfs/${pdfId}`);
      return response;
    } catch (error) {
      console.error('Error deleting PDF:', error);
      throw error;
    }
  }

  // Get PDF download URL
  getPDFDownloadUrl(pdfUrl) {
    // If it's already a direct S3 URL, return as is
    if (pdfUrl.includes('amazonaws.com') || pdfUrl.includes('s3')) {
      return pdfUrl;
    }
    
    // Otherwise, construct the download URL
    return `${this.apiUrl}/courses/download-pdf?url=${encodeURIComponent(pdfUrl)}`;
  }
}

export default new PDFUploadService();
