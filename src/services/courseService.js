import apiService from './api';

class CourseService {
  // Get all courses with optional filters
  async getCourses(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const endpoint = queryString ? `/courses?${queryString}` : '/courses';
      return await apiService.get(endpoint);
    } catch (error) {
      console.error('Get courses error:', error);
      throw error;
    }
  }

  // Get single course (for students - checks enrollment)
  async getCourse(courseId) {
    try {
      return await apiService.get(`/student-courses/${courseId}`);
    } catch (error) {
      console.error('Get course error:', error);
      throw error;
    }
  }

  // Get single course (public - no enrollment check)
  async getPublicCourse(courseId) {
    try {
      return await apiService.get(`/courses/${courseId}`);
    } catch (error) {
      console.error('Get public course error:', error);
      throw error;
    }
  }

  // Get single course (Admin - no enrollment check)
  async getCourseAdmin(courseId) {
    try {
      return await apiService.get(`/courses/${courseId}`);
    } catch (error) {
      console.error('Get course admin error:', error);
      throw error;
    }
  }

  // Create new course (Admin only)
  async createCourse(courseData) {
    try {
      console.log('🔧 CourseService: createCourse called');
      return await apiService.post('/courses', courseData);
    } catch (error) {
      console.error('Create course error:', error);
      throw error;
    }
  }

  // Update course (Admin only)
  async updateCourse(courseId, updateData) {
    try {
      return await apiService.put(`/courses/${courseId}`, updateData);
    } catch (error) {
      console.error('Update course error:', error);
      throw error;
    }
  }

  // Delete course (Admin only)
  async deleteCourse(courseId) {
    try {
      return await apiService.delete(`/courses/${courseId}`);
    } catch (error) {
      console.error('Delete course error:', error);
      throw error;
    }
  }

  // Publish/unpublish course
  async toggleCourseStatus(courseId, status) {
    try {
      return await this.updateCourse(courseId, { status });
    } catch (error) {
      console.error('Toggle course status error:', error);
      throw error;
    }
  }

  // Get course statistics
  async getCourseStats(courseId) {
    try {
      return await apiService.get(`/courses/${courseId}/stats`);
    } catch (error) {
      console.error('Get course stats error:', error);
      throw error;
    }
  }

  // Enroll student in course
  async enrollStudent(courseId, studentId) {
    try {
      return await apiService.post(`/courses/${courseId}/enroll`, { studentId });
    } catch (error) {
      console.error('Enroll student error:', error);
      throw error;
    }
  }

  // Get enrolled students
  async getEnrolledStudents(courseId) {
    try {
      return await apiService.get(`/courses/${courseId}/students`);
    } catch (error) {
      console.error('Get enrolled students error:', error);
      throw error;
    }
  }

  // Upload course thumbnail
  async uploadThumbnail(courseId, file) {
    try {
      console.log('🔧 CourseService: uploadThumbnail called');
      console.log('📋 Course ID:', courseId);
      console.log('📁 File object:', file);
      console.log('📏 File size:', file?.size);
      console.log('🏷️ File type:', file?.type);
      console.log('📝 File name:', file?.name);

      const formData = new FormData();
      formData.append('thumbnail', file);

      console.log('📤 Sending to API endpoint:', `/courses/${courseId}/thumbnail`);
      const response = await apiService.uploadFile(`/courses/${courseId}/thumbnail`, formData);
      console.log('📥 API response:', response);

      return response;
    } catch (error) {
      console.error('🔧 CourseService: Upload thumbnail error:', error);
      throw error;
    }
  }

  // Get course categories (now from API)
  async getCategories() {
    try {
      const response = await apiService.get('/categories?active=true');
      if (response.success) {
        return response.data.map(category => category.name);
      } else {
        // Fallback to default categories if API fails
        return ['Frontend', 'Backend', 'Database', 'Mobile', 'DevOps', 'AI/ML', 'Other'];
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      // Fallback to default categories if API fails
      return ['Frontend', 'Backend', 'Database', 'Mobile', 'DevOps', 'AI/ML', 'Other'];
    }
  }

  // Get course levels
  getLevels() {
    return ['Beginner', 'Intermediate', 'Advanced'];
  }

  // Get course statuses
  getStatuses() {
    return ['Draft', 'Published', 'Archived'];
  }

  // Validate course data
  async validateCourse(courseData) {
    const errors = [];

    if (!courseData.title?.trim()) {
      errors.push('Course title is required');
    } else if (courseData.title.length > 100) {
      errors.push('Course title must be less than 100 characters');
    }

    if (!courseData.description?.trim()) {
      errors.push('Course description is required');
    } else if (courseData.description.length > 1000) {
      errors.push('Course description must be less than 1000 characters');
    }

    if (!courseData.category) {
      errors.push('Course category is required');
    } else {
      try {
        const validCategories = await this.getCategories();
        if (!validCategories.includes(courseData.category)) {
          errors.push('Invalid course category');
        }
      } catch (error) {
        console.error('Error validating category:', error);
        // Skip category validation if API fails
      }
    }

    if (!courseData.instructor?.trim()) {
      errors.push('Instructor name is required');
    }

    if (courseData.price === undefined || courseData.price === null || courseData.price === '') {
      errors.push('Course price is required');
    } else if (isNaN(courseData.price) || courseData.price < 0) {
      errors.push('Course price must be a positive number');
    }

    if (courseData.level && !this.getLevels().includes(courseData.level)) {
      errors.push('Invalid course level');
    }

    // Don't validate thumbnail here as it's handled separately
    // Thumbnail is a File object that gets uploaded after course creation

    return errors;
  }

  // Format course data for display
  formatCourse(course) {
    return {
      ...course,
      formattedPrice: course.price ? `$${course.price.toFixed(2)}` : 'Free',
      formattedDuration: course.duration ? `${Math.floor(course.duration / 60)}h ${course.duration % 60}m` : '0h 0m',
      formattedDate: course.createdAt ? new Date(course.createdAt).toLocaleDateString() : '',
      totalStudents: course.enrolledStudents?.length || 0,
      totalChapters: course.chapters?.length || 0,
    };
  }

  // Part Management
  async createPart(courseId, partData) {
    try {
      return await apiService.post('/parts', { ...partData, courseId });
    } catch (error) {
      console.error('Create part error:', error);
      throw error;
    }
  }

  async updatePart(partId, partData) {
    try {
      return await apiService.put(`/parts/${partId}`, partData);
    } catch (error) {
      console.error('Update part error:', error);
      throw error;
    }
  }

  async deletePart(partId) {
    try {
      return await apiService.delete(`/parts/${partId}`);
    } catch (error) {
      console.error('Delete part error:', error);
      throw error;
    }
  }

  // Topic Management
  async createTopic(courseId, partId, topicData) {
    try {
      return await apiService.post('/topics', { ...topicData, courseId, partId });
    } catch (error) {
      console.error('Create topic error:', error);
      throw error;
    }
  }

  async updateTopic(topicId, topicData) {
    try {
      return await apiService.put(`/topics/${topicId}`, topicData);
    } catch (error) {
      console.error('Update topic error:', error);
      throw error;
    }
  }

  async deleteTopic(topicId) {
    try {
      return await apiService.delete(`/topics/${topicId}`);
    } catch (error) {
      console.error('Delete topic error:', error);
      throw error;
    }
  }

  // Chapter Management
  async createChapter(courseId, partId, topicId, chapterData) {
    try {
      return await apiService.post('/chapters', { ...chapterData, course: courseId, part: partId, topic: topicId });
    } catch (error) {
      console.error('Create chapter error:', error);
      throw error;
    }
  }

  async updateChapter(chapterId, chapterData) {
    try {
      return await apiService.put(`/chapters/${chapterId}`, chapterData);
    } catch (error) {
      console.error('Update chapter error:', error);
      throw error;
    }
  }

  async deleteChapter(chapterId) {
    try {
      return await apiService.delete(`/chapters/${chapterId}`);
    } catch (error) {
      console.error('Delete chapter error:', error);
      throw error;
    }
  }
}

// Create and export course service instance
const courseService = new CourseService();
export default courseService;
