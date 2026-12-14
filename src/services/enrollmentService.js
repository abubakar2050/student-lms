import apiService from './api';
import authService from './auth';

class EnrollmentService {
  // Request enrollment in a course
  async requestEnrollment(courseId, message = '') {
    try {
      // Get current user ID if available
      const user = authService.getUser();
      const userId = user ? (user._id || user.id) : null;
      
      const response = await apiService.post('/enrollments', {
        courseId,
        message,
        userId
      });
      return response;
    } catch (error) {
      console.error('Enrollment request error:', error);
      // Extract more detailed error information
      let errorMessage = 'Failed to request enrollment';
      
      if (error.response && error.response.message) {
        errorMessage = error.response.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      // Add specific error handling for common issues
      if (error.status === 401) {
        errorMessage = 'Authentication failed. Please log in again.';
      } else if (error.status === 403) {
        errorMessage = 'Access denied. Only students can request enrollment.';
      } else if (error.status === 404) {
        errorMessage = 'Course not found.';
      } else if (error.status === 400) {
        errorMessage = errorMessage || 'Invalid request. Please check your input.';
      }
      
      throw new Error(errorMessage);
    }
  }

  // Check if user is enrolled in a specific course
  async checkEnrollment(courseId) {
    try {
      // Get current user ID if available
      const user = authService.getUser();
      const userId = user ? (user._id || user.id) : null;
      
      const url = userId 
        ? `/enrollments/check/${courseId}?userId=${userId}`
        : `/enrollments/check/${courseId}`;
      
      const response = await apiService.get(url);
      return response;
    } catch (error) {
      console.error('Check enrollment error:', error);
      throw new Error(error.response?.data?.message || 'Failed to check enrollment status');
    }
  }

  // Get user's enrollment requests
  async getMyEnrollments() {
    try {
      // Get current user ID if available
      const user = authService.getUser();
      const userId = user ? (user._id || user.id) : null;
      
      const url = userId 
        ? `/enrollments/my-requests?userId=${userId}`
        : '/enrollments/my-requests';
      
      const response = await apiService.get(url);
      return response;
    } catch (error) {
      console.error('Get my enrollments error:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch enrollment requests');
    }
  }

  // Get all enrollment requests (Admin only)
  async getAllEnrollments(params = {}) {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const response = await apiService.get(`/enrollments?${queryParams}`);
      return response;
    } catch (error) {
      console.error('Get all enrollments error:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch enrollment requests');
    }
  }

  // Approve enrollment request (Admin only)
  async approveEnrollment(enrollmentId) {
    try {
      const response = await apiService.put(`/enrollments/${enrollmentId}/approve`);
      return response;
    } catch (error) {
      console.error('Approve enrollment error:', error);
      throw new Error(error.response?.data?.message || 'Failed to approve enrollment');
    }
  }

  // Reject enrollment request (Admin only)
  async rejectEnrollment(enrollmentId, rejectionReason = '') {
    try {
      const response = await apiService.put(`/enrollments/${enrollmentId}/reject`, {
        rejectionReason
      });
      return response;
    } catch (error) {
      console.error('Reject enrollment error:', error);
      throw new Error(error.response?.data?.message || 'Failed to reject enrollment');
    }
  }

  // Get enrollment statistics (Admin only)
  async getEnrollmentStats() {
    try {
      const response = await apiService.get('/enrollments/stats');
      return response;
    } catch (error) {
      console.error('Get enrollment stats error:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch enrollment statistics');
    }
  }

  // Get user's enrolled courses with progress
  async getMyEnrolledCourses() {
    try {
      // Get current user ID if available
      const user = authService.getUser();
      const userId = user ? user._id || user.id : null;
      
      if (!userId) {
        console.error('No user ID found');
        throw new Error('User not authenticated');
      }
      
      const url = `/enrollments/my-enrolled-courses?userId=${userId}`;
      
      const response = await apiService.get(url);
      return response;
    } catch (error) {
      console.error('Get enrolled courses error:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch enrolled courses');
    }
  }

  // Update enrollment status (Admin only)
  async updateEnrollmentStatus(enrollmentId, status, rejectionReason = '') {
    try {
      const response = await apiService.put(`/enrollments/${enrollmentId}/status`, {
        status,
        rejectionReason
      });
      return response;
    } catch (error) {
      console.error('Update enrollment status error:', error);
      throw new Error(error.response?.data?.message || 'Failed to update enrollment status');
    }
  }

  // Revoke enrollment (Admin only)
  async revokeEnrollment(enrollmentId, reason = '') {
    try {
      const response = await apiService.put(`/enrollments/${enrollmentId}/revoke`, {
        reason
      });
      return response;
    } catch (error) {
      console.error('Revoke enrollment error:', error);
      throw new Error(error.response?.data?.message || 'Failed to revoke enrollment');
    }
  }
}

export default new EnrollmentService();
