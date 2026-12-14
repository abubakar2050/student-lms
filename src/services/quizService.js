import apiService from './api';

class QuizService {
  // Get quiz by ID (for students)
  async getQuiz(quizId) {
    try {
      const response = await apiService.get(`/student-quizzes/${quizId}`);
      return response;
    } catch (error) {
      console.error('Get quiz error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to fetch quiz');
    }
  }

  // Get quizzes by course
  async getQuizzesByCourse(courseId) {
    try {
      const response = await apiService.get(`/student-quizzes/course/${courseId}`);
      return response;
    } catch (error) {
      console.error('Get quizzes by course error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to fetch quizzes');
    }
  }

  // Get quizzes by chapter (works for both admin and students)
  async getQuizzesByChapter(chapterId, isStudent = false) {
    try {
      const endpoint = isStudent ? `/student-quizzes/chapter/${chapterId}` : `/quizzes/chapter/${chapterId}`;
      const response = await apiService.get(endpoint);
      return response;
    } catch (error) {
      console.error('Get quizzes by chapter error:', error);
      // If admin endpoint fails and not student, try student endpoint
      if (!isStudent) {
        try {
          const response = await apiService.get(`/student-quizzes/chapter/${chapterId}`);
          return response;
        } catch (studentError) {
          throw new Error(error.response?.message || error.message || 'Failed to fetch quizzes');
        }
      }
      throw new Error(error.response?.message || error.message || 'Failed to fetch quizzes');
    }
  }

  // Submit quiz answers
  async submitQuiz(quizId, answers) {
    try {
      const response = await apiService.post('/quiz-results', {
        quizId,
        ...answers
      });
      return response;
    } catch (error) {
      console.error('Submit quiz error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to submit quiz');
    }
  }

  // Get quiz result by ID
  async getQuizResult(resultId) {
    try {
      const response = await apiService.get(`/quiz-results/${resultId}`);
      return response;
    } catch (error) {
      console.error('Get quiz result error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to fetch quiz result');
    }
  }

  // Get quiz history for a course
  async getQuizHistory(courseId, params = {}) {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const response = await apiService.get(`/quiz-results/course/${courseId}?${queryParams}`);
      return response;
    } catch (error) {
      console.error('Get quiz history error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to fetch quiz history');
    }
  }

  // Get quiz statistics
  async getQuizStats(courseId) {
    try {
      const response = await apiService.get(`/quiz-results/stats/${courseId}`);
      return response;
    } catch (error) {
      console.error('Get quiz stats error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to fetch quiz statistics');
    }
  }

  // Get all quiz results (Admin only)
  async getAllQuizResults(params = {}) {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const response = await apiService.get(`/quiz-results?${queryParams}`);
      return response;
    } catch (error) {
      console.error('Get all quiz results error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to fetch quiz results');
    }
  }

  // Admin methods for quiz management
  // Get all quizzes (Admin only)
  async getQuizzes(params = {}) {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const response = await apiService.get(`/quizzes?${queryParams}`);
      return response;
    } catch (error) {
      console.error('Get all quizzes error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to fetch quizzes');
    }
  }

  // Create quiz (Admin only)
  async createQuiz(quizData) {
    try {
      const response = await apiService.post('/quizzes', quizData);
      return response;
    } catch (error) {
      console.error('Create quiz error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to create quiz');
    }
  }

  // Update quiz (Admin only)
  async updateQuiz(quizId, quizData) {
    try {
      const response = await apiService.put(`/quizzes/${quizId}`, quizData);
      return response;
    } catch (error) {
      console.error('Update quiz error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to update quiz');
    }
  }

  // Delete quiz (Admin only)
  async deleteQuiz(quizId) {
    try {
      const response = await apiService.delete(`/quizzes/${quizId}`);
      return response;
    } catch (error) {
      console.error('Delete quiz error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to delete quiz');
    }
  }

  // Add question to quiz (Admin only)
  async addQuestion(quizId, questionData) {
    try {
      const response = await apiService.post(`/quizzes/${quizId}/questions`, questionData);
      return response;
    } catch (error) {
      console.error('Add question error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to add question');
    }
  }

  // Update question (Admin only)
  async updateQuestion(quizId, questionId, questionData) {
    try {
      const response = await apiService.put(`/quizzes/${quizId}/questions/${questionId}`, questionData);
      return response;
    } catch (error) {
      console.error('Update question error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to update question');
    }
  }

  // Delete question (Admin only)
  async deleteQuestion(quizId, questionId) {
    try {
      const response = await apiService.delete(`/quizzes/${quizId}/questions/${questionId}`);
      return response;
    } catch (error) {
      console.error('Delete question error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to delete question');
    }
  }

  // Toggle quiz status (publish/unpublish) (Admin only)
  async toggleQuizStatus(quizId, isPublished) {
    try {
      const response = await apiService.put(`/quizzes/${quizId}`, { isPublished });
      return response;
    } catch (error) {
      console.error('Toggle quiz status error:', error);
      throw new Error(error.response?.message || error.message || 'Failed to update quiz status');
    }
  }
}

export default new QuizService();