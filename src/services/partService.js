import API from './api';

const partService = {
    // Get all parts for a course
    getPartsByCourse: async (courseId) => {
        try {
            const response = await API.get(`/parts/course/${courseId}`);
            return response;
        } catch (error) {
            console.error('Get parts by course error:', error);
            throw error;
        }
    },

    // Get single part by ID
    getPart: async (partId) => {
        try {
            const response = await API.get(`/parts/${partId}`);
            return response;
        } catch (error) {
            console.error('Get part error:', error);
            throw error;
        }
    }
};

export default partService;
