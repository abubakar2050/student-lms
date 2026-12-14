import api from './api';

const liveSessionService = {
  // Get all live sessions
  getLiveSessions: async (params = {}) => {
    try {
      const queryParams = new URLSearchParams();
      
      if (params.status) queryParams.append('status', params.status);
      if (params.category) queryParams.append('category', params.category);
      if (params.page) queryParams.append('page', params.page);
      if (params.limit) queryParams.append('limit', params.limit);
      
      const response = await api.get(`/live-sessions?${queryParams.toString()}`);
      return response;
    } catch (error) {
      console.error('Error fetching live sessions:', error);
      throw error;
    }
  },

  // Get single live session
  getLiveSession: async (id) => {
    try {
      const response = await api.get(`/live-sessions/${id}`);
      return response;
    } catch (error) {
      console.error('Error fetching live session:', error);
      throw error;
    }
  },

  // Enroll in live session
  enrollInLiveSession: async (liveSessionId, userId) => {
    try {
      const response = await api.post(`/live-sessions/${liveSessionId}/enroll`, {
        userId
      });
      return response;
    } catch (error) {
      console.error('Error enrolling in live session:', error);
      throw error;
    }
  },

  // Create payment intent for live session
  createPaymentIntent: async (liveSessionId, userId) => {
    try {
      const response = await api.post(`/live-sessions/${liveSessionId}/create-payment-intent`, {
        userId
      });
      return response;
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  },

  // Get user's live session enrollments
  getMyEnrollments: async (userId) => {
    try {
      const response = await api.get(`/live-sessions/my-enrollments/${userId}`);
      return response;
    } catch (error) {
      console.error('Error fetching user enrollments:', error);
      throw error;
    }
  },

  // Get live session lectures for enrolled student
  getLiveSessionLectures: async (liveSessionId, userId) => {
    try {
      const response = await api.get(`/live-sessions/${liveSessionId}/lectures/${userId}`);
      return response;
    } catch (error) {
      console.error('Error fetching live session lectures:', error);
      throw error;
    }
  },

  // Mark attendance for a lecture
  markAttendance: async (liveSessionId, lectureId, userId, attended = true, duration = 0) => {
    try {
      const response = await api.post(`/live-sessions/${liveSessionId}/lectures/${lectureId}/attendance`, {
        userId,
        attended,
        duration
      });
      return response;
    } catch (error) {
      console.error('Error marking attendance:', error);
      throw error;
    }
  },

  // Get live session statistics
  getLiveSessionStats: async (liveSessionId) => {
    try {
      const response = await api.get(`/live-sessions/${liveSessionId}/stats`);
      return response;
    } catch (error) {
      console.error('Error fetching live session stats:', error);
      throw error;
    }
  },

  // Admin functions
  admin: {
    // Create live session
    createLiveSession: async (liveSessionData) => {
      try {
        const response = await api.post('/admin/live-sessions', liveSessionData);
        return response;
      } catch (error) {
        console.error('Error creating live session:', error);
        throw error;
      }
    },

    // Get all live sessions for admin
    getLiveSessions: async (params = {}) => {
      try {
        const queryParams = new URLSearchParams();
        
        if (params.status) queryParams.append('status', params.status);
        if (params.page) queryParams.append('page', params.page);
        if (params.limit) queryParams.append('limit', params.limit);
        
        const response = await api.get(`/admin/live-sessions?${queryParams.toString()}`);
        return response;
      } catch (error) {
        console.error('Error fetching admin live sessions:', error);
        throw error;
      }
    },

    // Get single live session for admin
    getLiveSession: async (id) => {
      try {
        const response = await api.get(`/admin/live-sessions/${id}`);
        return response;
      } catch (error) {
        console.error('Error fetching admin live session:', error);
        throw error;
      }
    },

    // Update live session
    updateLiveSession: async (id, liveSessionData) => {
      try {
        const response = await api.put(`/admin/live-sessions/${id}`, liveSessionData);
        return response;
      } catch (error) {
        console.error('Error updating live session:', error);
        throw error;
      }
    },

    // Delete live session
    deleteLiveSession: async (id) => {
      try {
        const response = await api.delete(`/admin/live-sessions/${id}`);
        return response;
      } catch (error) {
        console.error('Error deleting live session:', error);
        throw error;
      }
    },

    // Update live session status
    updateStatus: async (id, status) => {
      try {
        const response = await api.patch(`/admin/live-sessions/${id}/status`, { status });
        return response;
      } catch (error) {
        console.error('Error updating live session status:', error);
        throw error;
      }
    },

    // Create lecture for live session
    createLecture: async (liveSessionId, lectureData) => {
      try {
        const response = await api.post(`/admin/live-sessions/${liveSessionId}/lectures`, lectureData);
        return response.data;
      } catch (error) {
        console.error('Error creating lecture:', error);
        throw error;
      }
    },

    // Get single lecture
    getLecture: async (liveSessionId, lectureId) => {
      try {
        const response = await api.get(`/admin/live-sessions/${liveSessionId}/lectures/${lectureId}`);
        return response;
      } catch (error) {
        console.error('Error fetching lecture:', error);
        throw error;
      }
    },

    // Update lecture
    updateLecture: async (liveSessionId, lectureId, lectureData) => {
      try {
        const response = await api.put(`/admin/live-sessions/${liveSessionId}/lectures/${lectureId}`, lectureData);
        return response.data;
      } catch (error) {
        console.error('Error updating lecture:', error);
        throw error;
      }
    },

    // Upload recorded lecture video (URL method)
    uploadRecording: async (liveSessionId, lectureId, recordingData) => {
      try {
        const response = await api.post(`/admin/live-sessions/${liveSessionId}/lectures/${lectureId}/upload-recording`, recordingData);
        return response.data;
      } catch (error) {
        console.error('Error uploading recording:', error);
        throw error;
      }
    },

    // Upload recorded lecture video file
    uploadVideo: async (liveSessionId, lectureId, videoFile, onProgress = null) => {
      try {
        const formData = new FormData();
        formData.append('video', videoFile);

        const response = await api.uploadFile(`/admin/live-sessions/${liveSessionId}/lectures/${lectureId}/upload-video`, formData);
        return response;
      } catch (error) {
        console.error('Error uploading video:', error);
        throw error;
      }
    },

    // Get live session enrollments
    getEnrollments: async (liveSessionId) => {
      try {
        const response = await api.get(`/admin/live-sessions/${liveSessionId}/enrollments`);
        return response.data;
      } catch (error) {
        console.error('Error fetching enrollments:', error);
        throw error;
      }
    },

    // Get lecture attendance
    getLectureAttendance: async (liveSessionId, lectureId) => {
      try {
        const response = await api.get(`/admin/live-sessions/${liveSessionId}/lectures/${lectureId}/attendance`);
        return response.data;
      } catch (error) {
        console.error('Error fetching attendance:', error);
        throw error;
      }
    },

    // Get live session analytics
    getAnalytics: async (liveSessionId) => {
      try {
        const response = await api.get(`/admin/live-sessions/${liveSessionId}/analytics`);
        return response.data;
      } catch (error) {
        console.error('Error fetching analytics:', error);
        throw error;
      }
    }
  }
};

export default liveSessionService;
