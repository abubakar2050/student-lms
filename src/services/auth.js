import apiService from './api';

// Authentication service
class AuthService {
  // Login user
  async login(credentials) {
    try {
      const response = await apiService.post('/auth/login', credentials);
      
      if (response.success) {
        // Store token and user data
        if (response.user.role === 'admin') {
          localStorage.setItem('adminToken', response.token);
          localStorage.setItem('isAdmin', 'true');
        } else {
          localStorage.setItem('userToken', response.token);
          localStorage.setItem('isAdmin', 'false');
        }
        
        localStorage.setItem('user', JSON.stringify(response.user));
        
        return response;
      }
      
      throw new Error(response.message || 'Login failed');
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // Register user
  async register(userData) {
    try {
      const response = await apiService.post('/auth/register', userData);
      
      if (response.success) {
        // Store token and user data
        if (response.user.role === 'admin') {
          localStorage.setItem('adminToken', response.token);
          localStorage.setItem('isAdmin', 'true');
        } else {
          localStorage.setItem('userToken', response.token);
          localStorage.setItem('isAdmin', 'false');
        }
        
        localStorage.setItem('user', JSON.stringify(response.user));
        
        return response;
      }
      
      throw new Error(response.message || 'Registration failed');
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  // Get current user
  async getCurrentUser() {
    try {
      const response = await apiService.get('/auth/me');
      
      if (response.success) {
        localStorage.setItem('user', JSON.stringify(response.user));
        return response.user;
      }
      
      throw new Error(response.message || 'Failed to get user data');
    } catch (error) {
      console.error('Get current user error:', error);
      this.logout(); // Clear invalid token
      throw error;
    }
  }

  // Update user profile
  async updateProfile(profileData) {
    try {
      const response = await apiService.put('/auth/profile', profileData);
      
      if (response.success) {
        localStorage.setItem('user', JSON.stringify(response.user));
        return response;
      }
      
      throw new Error(response.message || 'Profile update failed');
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  }

  // Change password
  async changePassword(passwordData) {
    try {
      const response = await apiService.put('/auth/change-password', passwordData);
      return response;
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    }
  }

  // Impersonate user (Admin only)
  async impersonateUser(userId) {
    try {
      const response = await apiService.post(`/admin/impersonate/${userId}`);
      
      if (response.success) {
        // Store original admin info for switching back
        localStorage.setItem('originalAdminToken', localStorage.getItem('adminToken'));
        localStorage.setItem('originalAdminInfo', JSON.stringify(response.adminInfo));
        localStorage.setItem('isImpersonating', 'true');
        
        // Switch to user session
        localStorage.setItem('userToken', response.token);
        localStorage.setItem('adminToken', ''); // Clear admin token
        localStorage.setItem('isAdmin', 'false');
        localStorage.setItem('user', JSON.stringify(response.user));
        
        return response;
      }
      
      throw new Error(response.message || 'Impersonation failed');
    } catch (error) {
      console.error('Impersonate error:', error);
      throw error;
    }
  }

  // Switch back to admin
  switchBackToAdmin() {
    const originalAdminToken = localStorage.getItem('originalAdminToken');
    const originalAdminInfo = localStorage.getItem('originalAdminInfo');
    
    if (!originalAdminToken || !originalAdminInfo) {
      throw new Error('No admin session found to switch back to');
    }

    // Restore admin session
    localStorage.setItem('adminToken', originalAdminToken);
    localStorage.setItem('userToken', ''); // Clear user token
    localStorage.setItem('isAdmin', 'true');
    localStorage.setItem('user', originalAdminInfo);
    
    // Clear impersonation flags
    localStorage.removeItem('originalAdminToken');
    localStorage.removeItem('originalAdminInfo');
    localStorage.removeItem('isImpersonating');
  }

  // Check if currently impersonating
  isImpersonating() {
    return localStorage.getItem('isImpersonating') === 'true';
  }

  // Get original admin info
  getOriginalAdminInfo() {
    const adminInfo = localStorage.getItem('originalAdminInfo');
    return adminInfo ? JSON.parse(adminInfo) : null;
  }

  // Logout user
  logout() {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('userToken');
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('user');
    localStorage.removeItem('originalAdminToken');
    localStorage.removeItem('originalAdminInfo');
    localStorage.removeItem('isImpersonating');
  }

  // Check if user is authenticated
  isAuthenticated() {
    const token = localStorage.getItem('adminToken') || localStorage.getItem('userToken');
    return !!token;
  }

  // Check if user is admin
  isAdmin() {
    return localStorage.getItem('isAdmin') === 'true';
  }

  // Get stored user data
  getUser() {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  }

  // Get auth token
  getToken() {
    return localStorage.getItem('adminToken') || localStorage.getItem('userToken');
  }
}

// Create and export auth service instance
const authService = new AuthService();
export default authService;
