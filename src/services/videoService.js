import apiService from './api';

class VideoService {
  constructor() {
    // Simple configuration
  }

  // Validate video file before upload
  validateVideoFile(file) {
    const maxSize = 100 * 1024 * 1024*10; // 1000MB
    const allowedTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/webm', 'video/mkv'];
    
    if (!file) {
      throw new Error('No file selected');
    }
    
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Invalid file type. Please select a video file.');
    }
    
    if (file.size > maxSize) {
      throw new Error('File too large. Maximum size is 100MB.');
    }
    
    return true;
  }

  // Prepare FormData for upload
  prepareUploadData(file, metadata) {
    const formData = new FormData();
    formData.append('video', file);
    formData.append('title', metadata.title);
    formData.append('courseId', metadata.courseId);
    formData.append('chapterId', metadata.chapterId);
    if (metadata.description) {
      formData.append('description', metadata.description);
    }
    return formData;
  }

  // Simple video upload
  async uploadVideo(formData, onProgress = null) {
    try {
      const token = apiService.getAuthToken();
      
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.timeout = 300000;  

        if (onProgress) {
          xhr.upload.addEventListener('progress', (event) => {
            if (event.lengthComputable) {
              const percentComplete = Math.round((event.loaded / event.total) * 100);
              onProgress(percentComplete);
            }
          });
        }

        xhr.addEventListener('load', () => {
          try {
            const response = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300) {
              resolve(response);
            } else {
              reject(new Error(response.message || `Upload failed: ${xhr.status}`));
            }
          } catch (error) {
            reject(new Error('Failed to parse response'));
          }
        });

        xhr.addEventListener('error', () => {
          reject(new Error('Network error during upload'));
        });

        xhr.addEventListener('timeout', () => {
          reject(new Error('Upload timeout'));
        });

        xhr.open('POST', `${apiService.baseURL}/videos/upload`);
        
        if (token) {
          xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        }
        
        xhr.send(formData);
      });
    } catch (error) {
      console.error('Video upload error:', error);
      throw error;
    }
  }

  // Get all videos with filters
  async getVideos(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await apiService.get(`/videos${queryString ? `?${queryString}` : ''}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching videos:', error);
      throw error;
    }
  }

  // Get video by ID
  async getVideoById(videoId) {
    try {
      const response = await apiService.get(`/videos/${videoId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching video:', error);
      throw error;
    }
  }

  // Update video
  async updateVideo(videoId, updateData) {
    try {
      const response = await apiService.put(`/videos/${videoId}`, updateData);
      return response.data;
    } catch (error) {
      console.error('Error updating video:', error);
      throw error;
    }
  }

  // Delete video
  async deleteVideo(videoId) {
    try {
      const response = await apiService.delete(`/videos/${videoId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting video:', error);
      throw error;
    }
  }

  // Get videos by course
  async getVideosByCourse(courseId) {
    try {
      const response = await apiService.get(`/videos/course/${courseId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching course videos:', error);
      throw error;
    }
  }

  // Get videos by chapter
  async getVideosByChapter(chapterId) {
    try {
      const response = await apiService.get(`/videos/chapter/${chapterId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching chapter videos:', error);
      throw error;
    }
  }

  // Create video from URL
  async createVideoFromUrl(videoData) {
    try {
      const response = await apiService.post('/videos/create-from-url', videoData);
      return response;
    } catch (error) {
      console.error('Error creating video from URL:', error);
      throw error;
    }
  }
}

export default new VideoService();