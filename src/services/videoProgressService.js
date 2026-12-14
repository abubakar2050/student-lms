import apiService from './api';

class VideoProgressService {
  // Get video progress for a specific video
  async getVideoProgress(videoId) {
    try {
      const response = await apiService.get(`/video-progress/${videoId}`);
      return response;
    } catch (error) {
      console.error('Error getting video progress:', error);
      throw new Error(error.response?.message || error.message || 'Failed to get video progress');
    }
  }

  // Update video progress
  async updateVideoProgress(videoId, progressData) {
    try {
      const response = await apiService.post(`/video-progress/${videoId}`, progressData);
      return response;
    } catch (error) {
      console.error('Error updating video progress:', error);
      throw new Error(error.response?.message || error.message || 'Failed to update video progress');
    }
  }

  // Get all video progress for a chapter
  async getChapterVideoProgress(chapterId) {
    try {
      const response = await apiService.get(`/video-progress/chapter/${chapterId}`);
      return response;
    } catch (error) {
      console.error('Error getting chapter video progress:', error);
      throw new Error(error.response?.message || error.message || 'Failed to get chapter video progress');
    }
  }
}

export default new VideoProgressService();

