import api from './api';

const paymentService = {
  // Create payment intent
  createPaymentIntent: async (courseId, userId) => {
    try {
      const response = await api.post('/payments/create-payment-intent', {
        courseId,
        userId
      });
      return response;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create payment intent');
    }
  },

  // Confirm payment
  confirmPayment: async (paymentIntentId) => {
    try {
      const response = await api.post('/payments/confirm', {
        paymentIntentId
      });
      return response;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to confirm payment');
    }
  },

  // Get payment history
  getPaymentHistory: async (userId) => {
    try {
      const response = await api.get(`/payments/history?userId=${userId}`);
      return response;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch payment history');
    }
  },

  // Get all payments (admin)
  getAllPayments: async (params = {}) => {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const response = await api.get(`/payments${queryParams ? `?${queryParams}` : ''}`);
      return response;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch payments');
    }
  },

  // Get payment statistics
  getPaymentStats: async () => {
    try {
      const response = await api.get('/payments/stats');
      return response;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch payment statistics');
    }
  }
};

export default paymentService;

