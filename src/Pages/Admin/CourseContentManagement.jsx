import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Plus,
    Edit,
    Trash2,
    ChevronDown,
    ChevronRight,
    ArrowLeft,
    BookOpen,
    Layers,
    FileText,
    Save
} from 'lucide-react';
import { toast } from 'react-toastify';
import courseService from '../../services/courseService';
import partService from '../../services/partService';
import topicService from '../../services/topicService';
import chapterService from '../../services/chapterService';

const CourseContentManagement = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [expandedParts, setExpandedParts] = useState({});
    const [expandedTopics, setExpandedTopics] = useState({});

    // Modals
    const [showPartModal, setShowPartModal] = useState(false);
    const [showTopicModal, setShowTopicModal] = useState(false);
    const [showChapterModal, setShowChapterModal] = useState(false);

    // Form states
    const [partForm, setPartForm] = useState({ title: '', description: '' });
    const [topicForm, setTopicForm] = useState({ title: '', description: '', partId: '' });
    const [chapterForm, setChapterForm] = useState({ title: '', description: '', partId: '', topicId: '' });

    // Editing states
    const [editingPart, setEditingPart] = useState(null);
    const [editingTopic, setEditingTopic] = useState(null);
    const [editingChapter, setEditingChapter] = useState(null);

    useEffect(() => {
        if (courseId) {
            loadCourseContent();
        }
    }, [courseId]);

    const loadCourseContent = async () => {
        try {
            setLoading(true);
            const response = await courseService.getCourse(courseId);
            if (response.success) {
                setCourse(response.data);
            }
        } catch (error) {
            console.error('Error loading course:', error);
            toast.error('Failed to load course content');
        } finally {
            setLoading(false);
        }
    };

    const togglePart = (partId) => {
        setExpandedParts(prev => ({ ...prev, [partId]: !prev[partId] }));
    };

    const toggleTopic = (topicId) => {
        setExpandedTopics(prev => ({ ...prev, [topicId]: !prev[topicId] }));
    };

    // Part Management
    const handleCreatePart = async (e) => {
        e.preventDefault();
        try {
            const response = await courseService.createPart(courseId, partForm);
            if (response.success) {
                toast.success('Part created successfully');
                setShowPartModal(false);
                setPartForm({ title: '', description: '' });
                loadCourseContent();
            }
        } catch (error) {
            toast.error('Failed to create part');
        }
    };

    const handleEditPart = (part) => {
        setEditingPart(part);
        setPartForm({ title: part.title, description: part.description || '' });
        setShowPartModal(true);
    };

    const handleUpdatePart = async (e) => {
        e.preventDefault();
        try {
            const response = await courseService.updatePart(editingPart._id, partForm);
            if (response.success) {
                toast.success('Part updated successfully');
                setShowPartModal(false);
                setEditingPart(null);
                setPartForm({ title: '', description: '' });
                loadCourseContent();
            }
        } catch (error) {
            toast.error('Failed to update part');
        }
    };

    const handleDeletePart = async (partId) => {
        if (window.confirm('Are you sure? This will delete all topics and chapters in this part.')) {
            try {
                const response = await courseService.deletePart(partId);
                if (response.success) {
                    toast.success('Part deleted successfully');
                    loadCourseContent();
                }
            } catch (error) {
                toast.error('Failed to delete part');
            }
        }
    };

    // Topic Management
    const handleCreateTopic = async (e) => {
        e.preventDefault();
        try {
            const response = await courseService.createTopic(courseId, topicForm.partId, topicForm);
            if (response.success) {
                toast.success('Topic created successfully');
                setShowTopicModal(false);
                setTopicForm({ title: '', description: '', partId: '' });
                loadCourseContent();
            }
        } catch (error) {
            toast.error('Failed to create topic');
        }
    };

    const handleEditTopic = (topic, partId) => {
        setEditingTopic(topic);
        setTopicForm({ title: topic.title, description: topic.description || '', partId });
        setShowTopicModal(true);
    };

    const handleUpdateTopic = async (e) => {
        e.preventDefault();
        try {
            const response = await courseService.updateTopic(editingTopic._id, topicForm);
            if (response.success) {
                toast.success('Topic updated successfully');
                setShowTopicModal(false);
                setEditingTopic(null);
                setTopicForm({ title: '', description: '', partId: '' });
                loadCourseContent();
            }
        } catch (error) {
            toast.error('Failed to update topic');
        }
    };

    const handleDeleteTopic = async (topicId) => {
        if (window.confirm('Are you sure? This will delete all chapters in this topic.')) {
            try {
                const response = await courseService.deleteTopic(topicId);
                if (response.success) {
                    toast.success('Topic deleted successfully');
                    loadCourseContent();
                }
            } catch (error) {
                toast.error('Failed to delete topic');
            }
        }
    };

    // Chapter Management
    const handleCreateChapter = async (e) => {
        e.preventDefault();
        try {
            const response = await courseService.createChapter(courseId, chapterForm.partId, chapterForm.topicId, chapterForm);
            if (response.success) {
                toast.success('Chapter created successfully');
                setShowChapterModal(false);
                setChapterForm({ title: '', description: '', partId: '', topicId: '' });
                loadCourseContent();
            }
        } catch (error) {
            toast.error('Failed to create chapter');
        }
    };

    const handleManageChapterContent = (chapter) => {
        navigate(`/admin/chapters/${chapter._id}/content`);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!course) {
        return (
            <div className="p-6">
                <p className="text-red-600">Course not found</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/admin/courses')}
                        className="p-2 hover:bg-gray-100 rounded-lg"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Course Content</h1>
                        <p className="text-gray-600">{course.title}</p>
                    </div>
                </div>
                <button
                    onClick={() => setShowPartModal(true)}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Part
                </button>
            </div>

            {/* Course Structure */}
            <div className="bg-white rounded-lg shadow">
                {course.parts && course.parts.length > 0 ? (
                    <div className="divide-y">
                        {course.parts.map((part, partIndex) => (
                            <div key={part._id} className="p-4">
                                {/* Part Header */}
                                <div className="flex items-center justify-between">
                                    <button
                                        onClick={() => togglePart(part._id)}
                                        className="flex items-center gap-3 flex-1 text-left"
                                    >
                                        {expandedParts[part._id] ? (
                                            <ChevronDown className="w-5 h-5 text-gray-400" />
                                        ) : (
                                            <ChevronRight className="w-5 h-5 text-gray-400" />
                                        )}
                                        <BookOpen className="w-5 h-5 text-blue-600" />
                                        <div>
                                            <h3 className="font-semibold text-gray-900">
                                                Part {partIndex + 1}: {part.title}
                                            </h3>
                                            {part.description && (
                                                <p className="text-sm text-gray-600">{part.description}</p>
                                            )}
                                        </div>
                                    </button>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => {
                                                setTopicForm({ ...topicForm, partId: part._id });
                                                setShowTopicModal(true);
                                            }}
                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                                            title="Add Topic"
                                        >
                                            <Plus className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleEditPart(part)}
                                            className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDeletePart(part._id)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                {/* Topics */}
                                {expandedParts[part._id] && part.topics && part.topics.length > 0 && (
                                    <div className="ml-8 mt-4 space-y-3">
                                        {part.topics.map((topic, topicIndex) => (
                                            <div key={topic._id} className="border-l-2 border-gray-200 pl-4">
                                                {/* Topic Header */}
                                                <div className="flex items-center justify-between">
                                                    <button
                                                        onClick={() => toggleTopic(topic._id)}
                                                        className="flex items-center gap-3 flex-1 text-left"
                                                    >
                                                        {expandedTopics[topic._id] ? (
                                                            <ChevronDown className="w-4 h-4 text-gray-400" />
                                                        ) : (
                                                            <ChevronRight className="w-4 h-4 text-gray-400" />
                                                        )}
                                                        <Layers className="w-4 h-4 text-green-600" />
                                                        <div>
                                                            <h4 className="font-medium text-gray-900">
                                                                {partIndex + 1}.{topicIndex + 1} {topic.title}
                                                            </h4>
                                                            {topic.description && (
                                                                <p className="text-xs text-gray-600">{topic.description}</p>
                                                            )}
                                                        </div>
                                                    </button>
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => {
                                                                setChapterForm({ ...chapterForm, partId: part._id, topicId: topic._id });
                                                                setShowChapterModal(true);
                                                            }}
                                                            className="p-2 text-green-600 hover:bg-green-50 rounded"
                                                            title="Add Chapter"
                                                        >
                                                            <Plus className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleEditTopic(topic, part._id)}
                                                            className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                                                        >
                                                            <Edit className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteTopic(topic._id)}
                                                            className="p-2 text-red-600 hover:bg-red-50 rounded"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Chapters */}
                                                {expandedTopics[topic._id] && topic.chapters && topic.chapters.length > 0 && (
                                                    <div className="ml-8 mt-3 space-y-2">
                                                        {topic.chapters.map((chapter, chapterIndex) => (
                                                            <div
                                                                key={chapter._id}
                                                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    <FileText className="w-4 h-4 text-purple-600" />
                                                                    <span className="text-sm font-medium text-gray-900">
                                                                        {partIndex + 1}.{topicIndex + 1}.{chapterIndex + 1} {chapter.title}
                                                                    </span>
                                                                </div>
                                                                <button
                                                                    onClick={() => handleManageChapterContent(chapter)}
                                                                    className="px-3 py-1 text-sm bg-purple-600 text-white rounded hover:bg-purple-700"
                                                                >
                                                                    Manage Content
                                                                </button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-12 text-center">
                        <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600 mb-4">No parts yet. Start by adding a part to your course.</p>
                        <button
                            onClick={() => setShowPartModal(true)}
                            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Add First Part
                        </button>
                    </div>
                )}
            </div>

            {/* Part Modal */}
            {showPartModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h2 className="text-xl font-bold mb-4">
                            {editingPart ? 'Edit Part' : 'Create Part'}
                        </h2>
                        <form onSubmit={editingPart ? handleUpdatePart : handleCreatePart} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Title *
                                </label>
                                <input
                                    type="text"
                                    value={partForm.title}
                                    onChange={(e) => setPartForm({ ...partForm, title: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description
                                </label>
                                <textarea
                                    value={partForm.description}
                                    onChange={(e) => setPartForm({ ...partForm, description: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    rows={3}
                                />
                            </div>
                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowPartModal(false);
                                        setEditingPart(null);
                                        setPartForm({ title: '', description: '' });
                                    }}
                                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    {editingPart ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Topic Modal */}
            {showTopicModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h2 className="text-xl font-bold mb-4">
                            {editingTopic ? 'Edit Topic' : 'Create Topic'}
                        </h2>
                        <form onSubmit={editingTopic ? handleUpdateTopic : handleCreateTopic} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Title *
                                </label>
                                <input
                                    type="text"
                                    value={topicForm.title}
                                    onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description
                                </label>
                                <textarea
                                    value={topicForm.description}
                                    onChange={(e) => setTopicForm({ ...topicForm, description: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    rows={3}
                                />
                            </div>
                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowTopicModal(false);
                                        setEditingTopic(null);
                                        setTopicForm({ title: '', description: '', partId: '' });
                                    }}
                                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    {editingTopic ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Chapter Modal */}
            {showChapterModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h2 className="text-xl font-bold mb-4">Create Chapter</h2>
                        <form onSubmit={handleCreateChapter} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Title *
                                </label>
                                <input
                                    type="text"
                                    value={chapterForm.title}
                                    onChange={(e) => setChapterForm({ ...chapterForm, title: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description
                                </label>
                                <textarea
                                    value={chapterForm.description}
                                    onChange={(e) => setChapterForm({ ...chapterForm, description: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    rows={3}
                                />
                            </div>
                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowChapterModal(false);
                                        setChapterForm({ title: '', description: '', partId: '', topicId: '' });
                                    }}
                                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    Create
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CourseContentManagement;
