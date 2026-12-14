import apiService from './api';

class IssueService {
  // Create a new issue
  async createIssue(issueData) {
    try {
      return await apiService.post('/issues', issueData);
    } catch (error) {
      console.error('Create issue error:', error);
      throw error;
    }
  }

  // Get all issues (with optional filters)
  async getIssues(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const endpoint = queryString ? `/issues?${queryString}` : '/issues';
      return await apiService.get(endpoint);
    } catch (error) {
      console.error('Get issues error:', error);
      throw error;
    }
  }

  // Get single issue
  async getIssue(issueId) {
    try {
      return await apiService.get(`/issues/${issueId}`);
    } catch (error) {
      console.error('Get issue error:', error);
      throw error;
    }
  }

  // Update issue status (Admin only)
  async updateIssueStatus(issueId, status, adminNotes = null) {
    try {
      return await apiService.put(`/issues/${issueId}/status`, {
        status,
        adminNotes
      });
    } catch (error) {
      console.error('Update issue status error:', error);
      throw error;
    }
  }

  // Delete issue (Admin only)
  async deleteIssue(issueId) {
    try {
      return await apiService.delete(`/issues/${issueId}`);
    } catch (error) {
      console.error('Delete issue error:', error);
      throw error;
    }
  }
}

export default new IssueService();
