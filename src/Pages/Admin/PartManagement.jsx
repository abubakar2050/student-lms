import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, BookOpen, Search, ArrowLeft, Save, X } from 'lucide-react';
import { toast } from 'react-toastify';
import courseService from '../../services/courseService';
import partService from '../../services/partService';

const PartManagement = () => {
    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [parts, setParts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingPart, setEditingPart] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        order: 1
    });

    useEffect(() => {
        loadCourses();
    }, []);

    useEffect(() => {
        if (selectedCourse) {
            loadParts(selectedCourse._id);
        }
    }, [selectedCourse]);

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
            setLoading(true);
            const response = await partService.getPartsByCourse(courseId);
            if (response.success) {
                setParts(response.data || []);
            }
        } catch (error) {
            console.error('Error loading parts:', error);
            toast.error('Failed to load parts');
            setParts([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreatePart = async (e) => {
        e.preventDefault();
        try {
            const response = await courseService.createPart(selectedCourse._id, formData);
            if (response.success) {
                toast.success('Part created successfully');
                setShowModal(false);
                resetForm();
                loadParts(selectedCourse._id);
            }
        } catch (error) {
            console.error('Error creating part:', error);
            toast.error(error.response?.data?.message || 'Failed to create part');
        }
    };

    const handleUpdatePart = async (e) => {
        e.preventDefault();
        try {
            const response = await courseService.updatePart(editingPart._id, formData);
            if (response.success) {
                toast.success('Part updated successfully');
                setShowModal(false);
                setEditingPart(null);
                resetForm();
                loadParts(selectedCourse._id);
            }
        } catch (error) {
            console.error('Error updating part:', error);
            toast.error(error.response?.data?.message || 'Failed to update part');
        }
    };

    const handleDeletePart = async (partId) => {
        if (window.confirm('Are you sure? This will delete all topics and chapters in this part.')) {
            try {
                const response = await courseService.deletePart(partId);
                if (response.success) {
                    toast.success('Part deleted successfully');
                    loadParts(selectedCourse._id);
                }
            } catch (error) {
                console.error('Error deleting part:', error);
                toast.error(error.response?.data?.message || 'Failed to delete part');
            }
        }
    };

    const handleEditPart = (part) => {
        setEditingPart(part);
        setFormData({
            title: part.title,
            description: part.description || '',
            order: part.order
        });
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({
            title: '',
            description: '',
            order: parts.length + 1
        });
        setEditingPart(null);
    };

    const filteredCourses = courses.filter(course =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Part Management</h1>
                <p className="text-gray-600">Manage course parts and their structure</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Course Selection */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Course</h2>

                        {/* Search */}
                        <div className="relative mb-4">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <input
                                type="text"
                                placeholder="Search courses..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        {/* Course List */}
                        <div className="space-y-2 max-h-[600px] overflow-y-auto">
                            {loading ? (
                                <div className="text-center py-8">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                                </div>
                            ) : filteredCourses.length === 0 ? (
                                <p className="text-gray-500 text-center py-8">No courses found</p>
                            ) : (
                                filteredCourses.map((course) => (
                                    <button
                                        key={course._id}
                                        onClick={() => setSelectedCourse(course)}
                                        className={`w-full text-left p-3 rounded-lg transition-colors ${selectedCourse?._id === course._id
                                                ? 'bg-blue-100 border-2 border-blue-500'
                                                : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                                            }`}
                                    >
                                        <h3 className="font-medium text-gray-900 truncate">{course.title}</h3>
                                        <p className="text-xs text-gray-500 mt-1">{course.category}</p>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Parts List */}
                <div className="lg:col-span-2">
                    {selectedCourse ? (
                        <div className="bg-white rounded-lg shadow">
                            <div className="p-6 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-lg font-semibold text-gray-900">
                                            Parts for: {selectedCourse.title}
                                        </h2>
                                        <p className="text-sm text-gray-600 mt-1">
                                            {parts.length} part{parts.length !== 1 ? 's' : ''} total
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            resetForm();
                                            setShowModal(true);
                                        }}
                                        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                    >
                                        <Plus className="w-4 h-4 mr-2" />
                                        Add Part
                                    </button>
                                </div>
                            </div>

                            <div className="p-6">
                                {loading ? (
                                    <div className="text-center py-12">
                                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                                    </div>
                                ) : parts.length === 0 ? (
                                    <div className="text-center py-12">
                                        <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                        <p className="text-gray-600 mb-4">No parts yet</p>
                                        <button
                                            onClick={() => {
                                                resetForm();
                                                setShowModal(true);
                                            }}
                                            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                        >
                                            <Plus className="w-4 h-4 mr-2" />
                                            Add First Part
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {parts.map((part, index) => (
                                            <div
                                                key={part._id}
                                                className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                                            >
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                                                <span className="text-blue-600 font-semibold text-sm">
                                                                    {part.order}
                                                                </span>
                                                            </div>
                                                            <div>
                                                                <h3 className="font-semibold text-gray-900">
                                                                    {part.title}
                                                                </h3>
                                                                {part.description && (
                                                                    <p className="text-sm text-gray-600 mt-1">
                                                                        {part.description}
                                                                    </p>
                                                                )}
                                                                {/* <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                                                                    <span>{part.topics?.length || 0} topics</span>
                                                                    {part.duration && (
                                                                        <span>{part.duration} minutes</span>
                                                                    )}
                                                                </div> */}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2 ml-4">
                                                        <button
                                                            onClick={() => handleEditPart(part)}
                                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                                            title="Edit Part"
                                                        >
                                                            <Edit className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeletePart(part._id)}
                                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                                            title="Delete Part"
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
                    ) : (
                        <div className="bg-white rounded-lg shadow p-12 text-center">
                            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-600">Select a course to manage its parts</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900">
                                {editingPart ? 'Edit Part' : 'Create Part'}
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

                        <form onSubmit={editingPart ? handleUpdatePart : handleCreatePart} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Title *
                                </label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g., Introduction to Programming"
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
                                    placeholder="Brief description of this part..."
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
                                    Order in which this part appears in the course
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
                                    {editingPart ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PartManagement;
