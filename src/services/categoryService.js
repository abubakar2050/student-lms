import apiService from './api';

class CategoryService {
  // Get all categories
  async getCategories(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const endpoint = queryString ? `/categories?${queryString}` : '/categories';
      return await apiService.get(endpoint);
    } catch (error) {
      console.error('Get categories error:', error);
      throw error;
    }
  }

  // Get single category
  async getCategory(categoryId) {
    try {
      return await apiService.get(`/categories/${categoryId}`);
    } catch (error) {
      console.error('Get category error:', error);
      throw error;
    }
  }

  // Create category (Admin only)
  async createCategory(categoryData) {
    try {
      return await apiService.post('/categories', categoryData);
    } catch (error) {
      console.error('Create category error:', error);
      throw error;
    }
  }

  // Update category (Admin only)
  async updateCategory(categoryId, updateData) {
    try {
      return await apiService.put(`/categories/${categoryId}`, updateData);
    } catch (error) {
      console.error('Update category error:', error);
      throw error;
    }
  }

  // Delete category (Admin only)
  async deleteCategory(categoryId) {
    try {
      return await apiService.delete(`/categories/${categoryId}`);
    } catch (error) {
      console.error('Delete category error:', error);
      throw error;
    }
  }

  // Toggle category status (Admin only)
  async toggleCategoryStatus(categoryId) {
    try {
      return await apiService.patch(`/categories/${categoryId}/toggle`);
    } catch (error) {
      console.error('Toggle category status error:', error);
      throw error;
    }
  }

  // Update category sort order (Admin only)
  async updateSortOrder(categories) {
    try {
      return await apiService.patch('/categories/sort', { categories });
    } catch (error) {
      console.error('Update sort order error:', error);
      throw error;
    }
  }

  // Get active categories for dropdowns
  async getActiveCategories() {
    try {
      const response = await this.getCategories({ active: 'true' });
      return response;
    } catch (error) {
      console.error('Get active categories error:', error);
      throw error;
    }
  }

  // Validate category data
  validateCategory(categoryData) {
    const errors = [];

    if (!categoryData.name?.trim()) {
      errors.push('Category name is required');
    } else if (categoryData.name.length > 50) {
      errors.push('Category name must be less than 50 characters');
    }

    if (categoryData.description && categoryData.description.length > 200) {
      errors.push('Category description must be less than 200 characters');
    }

    if (categoryData.color && !/^#[0-9A-F]{6}$/i.test(categoryData.color)) {
      errors.push('Color must be a valid hex color (e.g., #3B82F6)');
    }

    if (categoryData.sortOrder !== undefined && (isNaN(categoryData.sortOrder) || categoryData.sortOrder < 0)) {
      errors.push('Sort order must be a non-negative number');
    }

    return errors;
  }

  // Format category data for display
  formatCategory(category) {
    return {
      ...category,
      formattedName: category.name.charAt(0).toUpperCase() + category.name.slice(1),
      statusText: category.isActive ? 'Active' : 'Inactive',
      statusColor: category.isActive ? 'green' : 'red'
    };
  }

  // Get default categories (fallback)
  getDefaultCategories() {
    return [
      { name: 'Frontend', description: 'Frontend development courses', color: '#3B82F6', icon: 'Monitor' },
      { name: 'Backend', description: 'Backend development courses', color: '#10B981', icon: 'Server' },
      { name: 'Database', description: 'Database management courses', color: '#F59E0B', icon: 'Database' },
      { name: 'Mobile', description: 'Mobile app development courses', color: '#8B5CF6', icon: 'Smartphone' },
      { name: 'DevOps', description: 'DevOps and deployment courses', color: '#EF4444', icon: 'Settings' },
      { name: 'AI/ML', description: 'Artificial Intelligence and Machine Learning', color: '#06B6D4', icon: 'Brain' },
      { name: 'Other', description: 'Other technology courses', color: '#6B7280', icon: 'BookOpen' }
    ];
  }
}

// Create and export category service instance
const categoryService = new CategoryService();
export default categoryService;
