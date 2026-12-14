import apiService from './api';

class AdminService {
  // Get dashboard statistics
  async getDashboardStats() {
    try {
      const response = await apiService.get('/admin/dashboard');
      return response;
    } catch (error) {
      console.error('Get dashboard stats error:', error);
      throw error;
    }
  }

  // Get all users with filters
  async getUsers(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const endpoint = queryString ? `/admin/users?${queryString}` : '/admin/users';
      return await apiService.get(endpoint);
    } catch (error) {
      console.error('Get users error:', error);
      throw error;
    }
  }

  // Update user status
  async updateUserStatus(userId, isActive) {
    try {
      return await apiService.put(`/admin/users/${userId}/status`, { isActive });
    } catch (error) {
      console.error('Update user status error:', error);
      throw error;
    }
  }

  // Toggle student status
  async toggleStudentStatus(studentId) {
    try {
      return await apiService.put(`/students/${studentId}/toggle-status`);
    } catch (error) {
      console.error('Toggle student status error:', error);
      throw error;
    }
  }

  // Impersonate user (login as user)
  async impersonateUser(userId) {
    try {
      return await apiService.post(`/admin/impersonate/${userId}`);
    } catch (error) {
      console.error('Impersonate user error:', error);
      throw error;
    }
  }

  // Update student status
  async updateStudentStatus(studentId, isActive) {
    try {
      return await apiService.put(`/students/${studentId}/status`, { isActive });
    } catch (error) {
      console.error('Update student status error:', error);
      throw error;
    }
  }

  // Delete user
  async deleteUser(userId) {
    try {
      return await apiService.delete(`/admin/users/${userId}`);
    } catch (error) {
      console.error('Delete user error:', error);
      throw error;
    }
  }

  // Create admin user
  async createAdmin(adminData) {
    try {
      return await apiService.post('/admin/create-admin', adminData);
    } catch (error) {
      console.error('Create admin error:', error);
      throw error;
    }
  }

  // Get enrollment statistics
  async getEnrollmentStats() {
    try {
      return await apiService.get('/enrollments/stats');
    } catch (error) {
      console.error('Get enrollment stats error:', error);
      throw error;
    }
  }

  // Get all students with filters and pagination
  async getStudents(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const endpoint = queryString ? `/students?${queryString}` : '/students';
      return await apiService.get(endpoint);
    } catch (error) {
      console.error('Get students error:', error);
      throw error;
    }
  }

  // Get student statistics
  async getStudentStats() {
    try {
      const response = await apiService.get('/admin/dashboard');
      if (response.success) {
        return {
          success: true,
          data: {
            totalStudents: response.data.stats.totalStudents,
            activeStudents: response.data.stats.activeStudents,
            inactiveStudents: response.data.stats.totalStudents - response.data.stats.activeStudents,
            suspendedStudents: 0 // This would need to be added to the backend
          }
        };
      }
      return response;
    } catch (error) {
      console.error('Get student stats error:', error);
      throw error;
    }
  }

  // Update enrollment status
  async updateEnrollmentStatus(enrollmentId, status, rejectionReason = '') {
    try {
      return await apiService.put(`/enrollments/${enrollmentId}/status`, { 
        status, 
        rejectionReason 
      });
    } catch (error) {
      console.error('Update enrollment status error:', error);
      throw error;
    }
  }

  // Revoke enrollment
  async revokeEnrollment(enrollmentId, reason = '') {
    try {
      return await apiService.put(`/enrollments/${enrollmentId}/revoke`, { reason });
    } catch (error) {
      console.error('Revoke enrollment error:', error);
      throw error;
    }
  }

  // Get student progress
  async getStudentProgress(studentId) {
    try {
      return await apiService.get(`/students/${studentId}/progress`);
    } catch (error) {
      console.error('Get student progress error:', error);
      throw error;
    }
  }
}

export default new AdminService();
