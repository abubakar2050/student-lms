import apiService from './api';

class ChapterService {
  // Get chapter by ID (for students)
  async getChapter(chapterId) {
    try {
      const response = await apiService.get(`/student-chapters/${chapterId}`);
      return response;
    } catch (error) {
      console.error('Get chapter error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to fetch chapter');
    }
  }

  // Get chapters by course (for students)
  async getChaptersByCourse(courseId) {
    try {
      const response = await apiService.get(`/student-chapters/course/${courseId}`);
      return response;
    } catch (error) {
      console.error('Get chapters by course error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to fetch chapters');
    }
  }

  // Get chapters by course (for admin)
  async getChaptersByCourseAdmin(courseId) {
    try {
      const response = await apiService.get(`/chapters/course/${courseId}`);
      return response;
    } catch (error) {
      console.error('Get chapters by course (admin) error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to fetch chapters');
    }
  }

  // Get single chapter by ID (for admin)
  async getChapterAdmin(chapterId) {
    try {
      const response = await apiService.get(`/chapters/${chapterId}`);
      return response;
    } catch (error) {
      console.error('Get chapter (admin) error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to fetch chapter');
    }
  }

  // Get all chapters (Admin only)
  async getAllChapters(params = {}) {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const response = await apiService.get(`/chapters?${queryParams}`);
      return response;
    } catch (error) {
      console.error('Get all chapters error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to fetch chapters');
    }
  }

  // Create chapter (Admin only)
  async createChapter(chapterData) {
    try {
      const response = await apiService.post('/chapters', chapterData);
      return response;
    } catch (error) {
      console.error('Create chapter error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to create chapter');
    }
  }

  // Update chapter (Admin only)
  async updateChapter(chapterId, chapterData) {
    try {
      const response = await apiService.put(`/chapters/${chapterId}`, chapterData);
      return response;
    } catch (error) {
      console.error('Update chapter error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to update chapter');
    }
  }

  // Delete chapter (Admin only)
  async deleteChapter(chapterId) {
    try {
      const response = await apiService.delete(`/chapters/${chapterId}`);
      return response;
    } catch (error) {
      console.error('Delete chapter error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to delete chapter');
    }
  }

  // Sort chapters by order
  sortChaptersByOrder(chapters) {
    if (!Array.isArray(chapters)) {
      return [];
    }
    return chapters.sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  // Validate chapter data
  validateChapter(chapterData) {
    const errors = [];
    
    if (!chapterData.title || chapterData.title.trim().length === 0) {
      errors.push('Chapter title is required');
    }
    
    if (!chapterData.description || chapterData.description.trim().length === 0) {
      errors.push('Chapter description is required');
    }
    
    if (!chapterData.courseId) {
      errors.push('Course selection is required');
    }
    
    return errors;
  }

  // Toggle chapter status (publish/unpublish)
  async toggleChapterStatus(chapterId, isPublished) {
    try {
      const response = await apiService.put(`/chapters/${chapterId}`, { isPublished });
      return response;
    } catch (error) {
      console.error('Toggle chapter status error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to update chapter status');
    }
  }
}

export default new ChapterService();