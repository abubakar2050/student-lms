import apiService from './api';

class AccessControlService {
    /**
     * Check if student has access to specific content
     * @param {string} courseId - Course ID
     * @param {string} contentType - Type of content ('topic', 'part', 'chapter')
     * @param {string} contentId - ID of the content to check
     * @returns {Promise<{hasAccess: boolean, isRestricted: boolean}>}
     */
    async checkAccess(courseId, contentType, contentId) {
        try {
            const response = await apiService.post('/access-control/check-access', {
                courseId,
                contentType,
                contentId
            });

            return {
                hasAccess: response.data.hasAccess,
                isRestricted: response.data.isRestricted || false
            };
        } catch (error) {
            console.error('Error checking access:', error);
            // If there's an error, grant access by default to avoid blocking students
            return {
                hasAccess: true,
                isRestricted: false
            };
        }
    }

    /**
     * Check multiple content items at once
     * @param {string} courseId - Course ID
     * @param {Array<{type: string, id: string}>} items - Array of items to check
     * @returns {Promise<Map<string, boolean>>} Map of contentId to hasAccess
     */
    async checkMultipleAccess(courseId, items) {
        const accessMap = new Map();

        try {
            // Check all items in parallel
            const promises = items.map(item =>
                this.checkAccess(courseId, item.type, item.id)
            );

            const results = await Promise.all(promises);

            items.forEach((item, index) => {
                accessMap.set(item.id, results[index].hasAccess);
            });

            return accessMap;
        } catch (error) {
            console.error('Error checking multiple access:', error);
            // Grant access to all by default on error
            items.forEach(item => {
                accessMap.set(item.id, true);
            });
            return accessMap;
        }
    }

    /**
     * Filter a list of content items based on access control
     * @param {string} courseId - Course ID
     * @param {string} contentType - Type of content
     * @param {Array} items - Array of content items with _id property
     * @returns {Promise<Array>} Filtered array of accessible items
     */
    async filterAccessibleContent(courseId, contentType, items) {
        if (!items || items.length === 0) return [];

        try {
            const checkItems = items.map(item => ({
                type: contentType,
                id: item._id
            }));

            const accessMap = await this.checkMultipleAccess(courseId, checkItems);

            return items.filter(item => accessMap.get(item._id));
        } catch (error) {
            console.error('Error filtering accessible content:', error);
            // Return all items by default on error
            return items;
        }
    }
}

export default new AccessControlService();
