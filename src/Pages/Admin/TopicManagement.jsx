import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, BookOpen, Search, ArrowLeft, Save, X, Filter, ChevronRight } from 'lucide-react';
import { toast } from 'react-toastify';
import courseService from '../../services/courseService';
import partService from '../../services/partService';
import topicService from '../../services/topicService';

const TopicManagement = () => {
    const [courses, setCourses] = useState([]);
    const [parts, setParts] = useState([]);
    const [topics, setTopics] = useState([]);

    const [selectedCourse, setSelectedCourse] = useState(null);
    const [selectedPart, setSelectedPart] = useState(null);

    const [loading, setLoading] = useState(true);
    const [loadingParts, setLoadingParts] = useState(false);
    const [loadingTopics, setLoadingTopics] = useState(false);

    const [searchCourseTerm, setSearchCourseTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingTopic, setEditingTopic] = useState(null);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        order: 1
    });

    // Load initial courses
    useEffect(() => {
        loadCourses();
    }, []);

    // Load parts when course is selected
    useEffect(() => {
        if (selectedCourse) {
            setParts([]);
            setTopics([]);
            setSelectedPart(null);
            loadParts(selectedCourse._id);
        } else {
            setParts([]);
            setTopics([]);
            setSelectedPart(null);
        }
    }, [selectedCourse]);

    // Load topics when part is selected
    useEffect(() => {
        if (selectedPart) {
            loadTopics(selectedPart._id);
        } else {
            setTopics([]);
        }
    }, [selectedPart]);

    const loadCourses = async () => {
        try {
            setLoading(true);
            const response = await courseService.getCourses({ status: 'all' });
            if (response.success) {
                setCourses(response.data.courses || response.data || []);
            }
        } catch (error) {
            console.error('Error loading courses:', error);
            toast.error('Failed to load courses');
        } finally {
            setLoading(false);
        }
    };

    const loadParts = async (courseId) => {
        try {
            setLoadingParts(true);
            const response = await partService.getPartsByCourse(courseId);
            if (response.success) {
                setParts(response.data || []);
            }
        } catch (error) {
            console.error('Error loading parts:', error);
            toast.error('Failed to load parts');
            setParts([]);
        } finally {
            setLoadingParts(false);
        }
    };

    const loadTopics = async (partId) => {
        try {
            setLoadingTopics(true);
            // Defaulting to API call directly or via service if exists for specific part
            // Using logic similar to getTopicsByPart
            const response = await topicService.getTopicsByPart(partId);
            if (response.success) {
                setTopics(response.data || []);
            }
        } catch (error) {
            console.error('Error loading topics:', error);
            toast.error('Failed to load topics');
            setTopics([]);
        } finally {
            setLoadingTopics(false);
        }
    };

    const handleCreateTopic = async (e) => {
        e.preventDefault();
        try {
            const response = await courseService.createTopic(selectedCourse._id, selectedPart._id, formData);
            if (response.success) {
                toast.success('Topic created successfully');
                setShowModal(false);
                resetForm();
                loadTopics(selectedPart._id);
            }
        } catch (error) {
            console.error('Error creating topic:', error);
            toast.error(error.response?.data?.message || 'Failed to create topic');
        }
    };

    const handleUpdateTopic = async (e) => {
        e.preventDefault();
        try {
            const response = await courseService.updateTopic(editingTopic._id, formData);
            if (response.success) {
                toast.success('Topic updated successfully');
                setShowModal(false);
                setEditingTopic(null);
                // Don't reset order entirely, maybe keep incrementing or standard reset
                resetForm();
                loadTopics(selectedPart._id);
            }
        } catch (error) {
            console.error('Error updating topic:', error);
            toast.error(error.response?.data?.message || 'Failed to update topic');
        }
    };

    const handleDeleteTopic = async (topicId) => {
        if (window.confirm('Are you sure? This will delete all chapters in this topic.')) {
            try {
                const response = await courseService.deleteTopic(topicId);
                if (response.success) {
                    toast.success('Topic deleted successfully');
                    loadTopics(selectedPart._id);
                }
            } catch (error) {
                console.error('Error deleting topic:', error);
                toast.error(error.response?.data?.message || 'Failed to delete topic');
            }
        }
    };

    const handleEditTopic = (topic) => {
        setEditingTopic(topic);
        setFormData({
            title: topic.title,
            description: topic.description || '',
            order: topic.order
        });
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({
            title: '',
            description: '',
            order: topics.length + 1
        });
        setEditingTopic(null);
    };

    const filteredCourses = courses.filter(course =>
        course.title.toLowerCase().includes(searchCourseTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Topic Management</h1>
                <p className="text-gray-600">Manage topics within course parts</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* 1. Course Selection (Left Col) */}
                <div className="lg:col-span-3">
                    <div className="bg-white rounded-lg shadow p-6 h-full">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">1. Select Course</h2>

                        {/* Search */}
                        <div className="relative mb-4">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <input
                                type="text"
                                placeholder="Search courses..."
                                value={searchCourseTerm}
                                onChange={(e) => setSearchCourseTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                            />
                        </div>

                        {/* List */}
                        <div className="space-y-2 max-h-[600px] overflow-y-auto">
                            {loading ? (
                                <div className="text-center py-4">
                                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                                </div>
                            ) : filteredCourses.length === 0 ? (
                                <p className="text-gray-500 text-center py-4 text-sm">No courses found</p>
                            ) : (
                                filteredCourses.map((course) => (
                                    <button
                                        key={course._id}
                                        onClick={() => setSelectedCourse(course)}
                                        className={`w-full text-left p-3 rounded-lg transition-colors border ${selectedCourse?._id === course._id
                                            ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500'
                                            : 'bg-white hover:bg-gray-50 border-gray-200'
                                            }`}
                                    >
                                        <h3 className="font-medium text-gray-900 text-sm truncate">{course.title}</h3>
                                        <div className="flex justify-between mt-1">
                                            <span className="text-xs text-gray-500">{course.category}</span>
                                            {selectedCourse?._id === course._id && <ChevronRight className="w-4 h-4 text-blue-500" />}
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* 2. Part Selection (Middle Col) */}
                <div className="lg:col-span-3">
                    <div className="bg-white rounded-lg shadow p-6 h-full relative">
                        {/* Overlay if no course selected */}
                        {!selectedCourse && (
                            <div className="absolute inset-0 bg-gray-50/50 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg">
                                <div className="text-center p-4">
                                    <ArrowLeft className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                    <p className="text-sm text-gray-500">Select a course first</p>
                                </div>
                            </div>
                        )}

                        <h2 className="text-lg font-semibold text-gray-900 mb-4">2. Select Part</h2>

                        <div className="space-y-2 max-h-[660px] overflow-y-auto">
                            {loadingParts ? (
                                <div className="text-center py-4">
                                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                                </div>
                            ) : parts.length === 0 && selectedCourse ? (
                                <div className="text-center py-8">
                                    <p className="text-sm text-gray-500">No parts found in this course.</p>
                                </div>
                            ) : (
                                parts.map((part) => (
                                    <button
                                        key={part._id}
                                        onClick={() => setSelectedPart(part)}
                                        className={`w-full text-left p-3 rounded-lg transition-colors border ${selectedPart?._id === part._id
                                            ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500'
                                            : 'bg-white hover:bg-gray-50 border-gray-200'
                                            }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-gray-100 rounded text-xs font-semibold text-gray-600">
                                                {part.order}
                                            </span>
                                            <h3 className="font-medium text-gray-900 text-sm truncate flex-1">{part.title}</h3>
                                            {selectedPart?._id === part._id && <ChevronRight className="w-4 h-4 text-blue-500" />}
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* 3. Topics Management (Right Col - Wider) */}
                <div className="lg:col-span-6">
                    <div className="bg-white rounded-lg shadow h-full relative">
                        {/* Overlay if no part selected */}
                        {!selectedPart && (
                            <div className="absolute inset-0 bg-gray-50/50 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg">
                                <div className="text-center p-4">
                                    <ArrowLeft className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                                    <p className="text-gray-500">Select a part to manage topics</p>
                                </div>
                            </div>
                        )}

                        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">3. Topics</h2>
                                {selectedPart && (
                                    <p className="text-sm text-gray-500">In Part: {selectedPart.title}</p>
                                )}
                            </div>
                            <button
                                onClick={() => {
                                    resetForm();
                                    setShowModal(true);
                                }}
                                disabled={!selectedPart}
                                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Add Topic
                            </button>
                        </div>

                        <div className="p-6">
                            {loadingTopics ? (
                                <div className="text-center py-12">
                                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto"></div>
                                </div>
                            ) : topics.length === 0 ? (
                                <div className="text-center py-12">
                                    <Filter className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                    <p className="text-gray-600 mb-2">No topics created yet.</p>
                                    <p className="text-sm text-gray-400">Click "Add Topic" to create one.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {topics.map((topic) => (
                                        <div
                                            key={topic._id}
                                            className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors bg-white"
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                                                            <span className="text-indigo-600 font-semibold text-sm">
                                                                {topic.order}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <h3 className="font-semibold text-gray-900">
                                                                {topic.title}
                                                            </h3>
                                                            {topic.description && (
                                                                <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                                                    {topic.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 ml-4">
                                                    <button
                                                        onClick={() => handleEditTopic(topic)}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                                        title="Edit Topic"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteTopic(topic._id)}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                                        title="Delete Topic"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900">
                                {editingTopic ? 'Edit Topic' : 'Create Topic'}
                            </h2>
                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    resetForm();
                                }}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={editingTopic ? handleUpdateTopic : handleCreateTopic} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Title *
                                </label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g., Arrays and Loops"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    rows={4}
                                    placeholder="Brief description of this topic..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Order
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    value={formData.order}
                                    onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Position within the part
                                </p>
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        resetForm();
                                    }}
                                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 inline-flex items-center"
                                >
                                    <Save className="w-4 h-4 mr-2" />
                                    {editingTopic ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TopicManagement;
