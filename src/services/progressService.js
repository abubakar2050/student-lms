import apiService from './api';

class ProgressService {
  // Mark a chapter as completed
  async markChapterComplete(chapterId) {
    try {
      const response = await apiService.post(`/progress/chapter/${chapterId}/complete`);
      return response;
    } catch (error) {
      console.error('Error marking chapter complete:', error);
      throw new Error(error.response?.message || error.message || 'Failed to mark chapter as complete');
    }
  }

  // Mark a chapter as incomplete
  async markChapterIncomplete(chapterId) {
    try {
      const response = await apiService.post(`/progress/chapter/${chapterId}/incomplete`);
      return response;
    } catch (error) {
      console.error('Error marking chapter incomplete:', error);
      throw new Error(error.response?.message || error.message || 'Failed to mark chapter as incomplete');
    }
  }

  // Get user's progress for a specific course
  async getCourseProgress(courseId) {
    try {
      const response = await apiService.get(`/progress/course/${courseId}`);
      return response;
    } catch (error) {
      console.error('Error getting course progress:', error);
      throw new Error(error.response?.message || error.message || 'Failed to get course progress');
    }
  }

  // Get user's progress for all courses
  async getAllProgress() {
    try {
      const response = await apiService.get('/progress/all');
      return response;
    } catch (error) {
      console.error('Error getting all progress:', error);
      throw new Error(error.response?.message || error.message || 'Failed to get progress data');
    }
  }

  // Get chapter completion status
  async getChapterStatus(chapterId) {
    try {
      const response = await apiService.get(`/progress/chapter/${chapterId}/status`);
      return response;
    } catch (error) {
      console.error('Error getting chapter status:', error);
      throw new Error(error.response?.message || error.message || 'Failed to get chapter status');
    }
  }
}

export default new ProgressService();
