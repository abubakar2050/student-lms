import API from './api';

const topicService = {
    // Get all topics for a part
    getTopicsByPart: async (partId) => {
        try {
            const response = await API.get(`/topics/part/${partId}`);
            return response;
        } catch (error) {
            console.error('Get topics by part error:', error);
            throw error;
        }
    },

    // Get single topic by ID
    getTopic: async (topicId) => {
        try {
            const response = await API.get(`/topics/${topicId}`);
            return response;
        } catch (error) {
            console.error('Get topic error:', error);
            throw error;
        }
    }
};

export default topicService;
