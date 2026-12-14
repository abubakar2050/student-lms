import React, { useState, useEffect } from 'react';
import {
    Shield,
    Users,
    BookOpen,
    Lock,
    Unlock,
    Search,
    Plus,
    Trash2,
    Edit,
    Calendar,
    AlertCircle,
    CheckCircle,
    X
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiService from '../../services/api';

const AccessControlManagement = () => {
    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [accessControls, setAccessControls] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCourse, setFilterCourse] = useState('');

    // Form state
    const [selectedStudent, setSelectedStudent] = useState('');
    const [selectedCourse, setSelectedCourse] = useState('');
    const [courseStructure, setCourseStructure] = useState(null);
    const [restrictedTopics, setRestrictedTopics] = useState([]);
    const [restrictedParts, setRestrictedParts] = useState([]);
    const [restrictedChapters, setRestrictedChapters] = useState([]);
    const [expiresAt, setExpiresAt] = useState('');
    const [notes, setNotes] = useState('');
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            console.log('🔄 Fetching data...');
            console.log('📍 Current students state BEFORE fetch:', students);

            const [studentsRes, coursesRes, accessControlsRes] = await Promise.all([
                apiService.get('/access-control/students'),
                apiService.get('/access-control/courses'),
                apiService.get('/access-control')
            ]);

            console.log('📊 Students Response:', studentsRes);
            console.log('📚 Courses Response:', coursesRes);
            console.log('🔒 Access Controls Response:', accessControlsRes);

            const studentsData = studentsRes.data || [];
            const coursesData = coursesRes.data || [];

            console.log('👥 Students data extracted:', studentsData);
            console.log('👥 Students count:', studentsData.length);
            console.log('👥 First student:', studentsData[0]);
            console.log('📖 Courses data extracted:', coursesData);
            console.log('📖 Courses count:', coursesData.length);

            setStudents(studentsData);
            setCourses(coursesData);
            setAccessControls(accessControlsRes.data || []);

            console.log('✅ Data loaded successfully');
            console.log('📍 Students state AFTER setStudents:', studentsData);
        } catch (error) {
            console.error('❌ Error fetching data:', error);
            console.error('❌ Error response:', error.response);
            console.error('❌ Error message:', error.message);
            toast.error('Failed to load data: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

    const fetchCourseStructure = async (courseId) => {
        try {
            const response = await apiService.get(`/access-control/course-structure/${courseId}`);
            setCourseStructure(response.data || null);
        } catch (error) {
            console.error('Error fetching course structure:', error);
            toast.error('Failed to load course structure');
        }
    };

    const handleCourseChange = (courseId) => {
        setSelectedCourse(courseId);
        if (courseId) {
            fetchCourseStructure(courseId);
        } else {
            setCourseStructure(null);
        }
        // Reset selections
        setRestrictedTopics([]);
        setRestrictedParts([]);
        setRestrictedChapters([]);
    };

    const handleOpenModal = (accessControl = null) => {
        if (accessControl) {
            setEditingId(accessControl._id);
            setSelectedStudent(accessControl.student._id);
            setSelectedCourse(accessControl.course._id);
            setRestrictedTopics(accessControl.restrictedTopics.map(t => t._id));
            setRestrictedParts(accessControl.restrictedParts.map(p => p._id));
            setRestrictedChapters(accessControl.restrictedChapters.map(c => c._id));
            setExpiresAt(accessControl.expiresAt ? accessControl.expiresAt.split('T')[0] : '');
            setNotes(accessControl.notes || '');
            fetchCourseStructure(accessControl.course._id);
        } else {
            resetForm();
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        resetForm();
    };

    const resetForm = () => {
        setEditingId(null);
        setSelectedStudent('');
        setSelectedCourse('');
        setCourseStructure(null);
        setRestrictedTopics([]);
        setRestrictedParts([]);
        setRestrictedChapters([]);
        setExpiresAt('');
        setNotes('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedStudent || !selectedCourse) {
            toast.error('Please select both student and course');
            return;
        }


        // Note: Restrictions are optional - if none selected, student has full access

        try {
            const data = {
                studentId: selectedStudent,
                courseId: selectedCourse,
                restrictedTopics,
                restrictedParts,
                restrictedChapters,
                expiresAt: expiresAt || null,
                notes
            };

            await apiService.post('/access-control', data);

            toast.success('Access control updated successfully');
            handleCloseModal();
            fetchData();
        } catch (error) {
            console.error('Error saving access control:', error);
            toast.error(error.response?.data?.message || 'Failed to save access control');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to remove this access control?')) {
            return;
        }

        try {
            await apiService.delete(`/access-control/${id}`);
            toast.success('Access control removed successfully');
            fetchData();
        } catch (error) {
            console.error('Error deleting access control:', error);
            toast.error('Failed to delete access control');
        }
    };

    const toggleSelection = (id, list, setList) => {
        if (list.includes(id)) {
            setList(list.filter(item => item !== id));
        } else {
            setList([...list, id]);
        }
    };

    const filteredAccessControls = accessControls.filter(ac => {
        const matchesSearch = ac.student?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            ac.student?.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCourse = !filterCourse || ac.course?._id === filterCourse;
        return matchesSearch && matchesCourse;
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Shield className="h-7 w-7 text-blue-600" />
                        Access Control Management
                    </h1>
                    <p className="text-gray-600 mt-1">Restrict student access to specific content</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <Plus className="h-5 w-5 mr-2" />
                    Restrict Access
                </button>
            </div>



            {/* Info Banner */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-blue-800">
                        <p className="font-medium">Restriction-Based Access Control</p>
                        <p className="mt-1">Students have <strong>full access</strong> to all course content by default. Use this to <strong>restrict</strong> access to specific topics, parts, or chapters.</p>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg shadow-sm p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by student name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    <select
                        value={filterCourse}
                        onChange={(e) => setFilterCourse(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        <option value="">All Courses</option>
                        {courses.map(course => (
                            <option key={course._id} value={course._id}>{course.title}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Access Controls List */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                {filteredAccessControls.length === 0 ? (
                    <div className="text-center py-12">
                        <Shield className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No access controls</h3>
                        <p className="mt-1 text-sm text-gray-500">Get started by restricting access for a student.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Student
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Course
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Restricted Access
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Expires
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredAccessControls.map((ac) => (
                                    <tr key={ac._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <Users className="h-5 w-5 text-gray-400 mr-2" />
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">{ac.student?.name}</div>
                                                    <div className="text-sm text-gray-500">{ac.student?.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <BookOpen className="h-5 w-5 text-gray-400 mr-2" />
                                                <span className="text-sm text-gray-900">{ac.course?.title}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900 space-y-1">
                                                {ac.restrictedTopics.length > 0 && (
                                                    <div className="flex items-center gap-1">
                                                        <Lock className="h-4 w-4 text-red-500" />
                                                        <span>{ac.restrictedTopics.length} Topics</span>
                                                    </div>
                                                )}
                                                {ac.restrictedParts.length > 0 && (
                                                    <div className="flex items-center gap-1">
                                                        <Lock className="h-4 w-4 text-orange-500" />
                                                        <span>{ac.restrictedParts.length} Parts</span>
                                                    </div>
                                                )}
                                                {ac.restrictedChapters.length > 0 && (
                                                    <div className="flex items-center gap-1">
                                                        <Lock className="h-4 w-4 text-yellow-600" />
                                                        <span>{ac.restrictedChapters.length} Chapters</span>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {ac.expiresAt ? (
                                                <div className="flex items-center gap-1 text-sm">
                                                    <Calendar className="h-4 w-4 text-gray-400" />
                                                    {new Date(ac.expiresAt).toLocaleDateString()}
                                                </div>
                                            ) : (
                                                <span className="text-sm text-gray-500">Never</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleOpenModal(ac)}
                                                    className="text-blue-600 hover:text-blue-900"
                                                >
                                                    <Edit className="h-5 w-5" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(ac._id)}
                                                    className="text-red-600 hover:text-red-900"
                                                >
                                                    <Trash2 className="h-5 w-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-900">
                                {editingId ? 'Edit Access Control' : 'Restrict Access'}
                            </h2>
                            <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            {/* Student and Course Selection */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Student *
                                    </label>
                                    <select
                                        value={selectedStudent}
                                        onChange={(e) => setSelectedStudent(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        required
                                        disabled={editingId}
                                    >
                                        <option value="">Select Student</option>
                                        {students.map(student => (
                                            <option key={student._id} value={student._id}>
                                                {student.name} ({student.email})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Course *
                                    </label>
                                    <select
                                        value={selectedCourse}
                                        onChange={(e) => handleCourseChange(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        required
                                        disabled={editingId}
                                    >
                                        <option value="">Select Course</option>
                                        {courses.map(course => (
                                            <option key={course._id} value={course._id}>
                                                {course.title}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Course Structure - Restrict Access */}
                            {courseStructure && (
                                <div className="space-y-4">
                                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                                        <div className="flex items-start gap-2">
                                            <Lock className="h-5 w-5 text-orange-600 mt-0.5" />
                                            <div className="text-sm text-orange-800">
                                                <p className="font-medium">Restrict access to specific content</p>
                                                <p className="mt-1">Select topics, parts, or chapters below to <strong>restrict</strong> access. Students will <strong>NOT</strong> be able to see the selected content.</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Topics */}
                                    {courseStructure.topics.length > 0 && (
                                        <div>
                                            <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                                <Lock className="h-4 w-4 text-red-500" />
                                                Restrict Topic Access
                                            </h3>
                                            <div className="border border-gray-200 rounded-lg p-4 max-h-48 overflow-y-auto">
                                                <div className="space-y-2">
                                                    {courseStructure.topics.map(topic => (
                                                        <label key={topic._id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                                                            <input
                                                                type="checkbox"
                                                                checked={restrictedTopics.includes(topic._id)}
                                                                onChange={() => toggleSelection(topic._id, restrictedTopics, setRestrictedTopics)}
                                                                className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                                                            />
                                                            <span className="text-sm text-gray-700">{topic.title}</span>
                                                            {topic.part && (
                                                                <span className="text-xs text-gray-500">({topic.part.title})</span>
                                                            )}
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Parts */}
                                    {courseStructure.parts.length > 0 && (
                                        <div>
                                            <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                                <Lock className="h-4 w-4 text-orange-500" />
                                                Restrict Part Access
                                            </h3>
                                            <div className="border border-gray-200 rounded-lg p-4 max-h-48 overflow-y-auto">
                                                <div className="space-y-2">
                                                    {courseStructure.parts.map(part => (
                                                        <label key={part._id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                                                            <input
                                                                type="checkbox"
                                                                checked={restrictedParts.includes(part._id)}
                                                                onChange={() => toggleSelection(part._id, restrictedParts, setRestrictedParts)}
                                                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                            />
                                                            <span className="text-sm text-gray-700">{part.title}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Chapters */}
                                    {courseStructure.chapters.length > 0 && (
                                        <div>
                                            <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                                <Lock className="h-4 w-4 text-yellow-600" />
                                                Restrict Chapter Access
                                            </h3>
                                            <div className="border border-gray-200 rounded-lg p-4 max-h-48 overflow-y-auto">
                                                <div className="space-y-2">
                                                    {courseStructure.chapters.map(chapter => (
                                                        <label key={chapter._id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                                                            <input
                                                                type="checkbox"
                                                                checked={restrictedChapters.includes(chapter._id)}
                                                                onChange={() => toggleSelection(chapter._id, restrictedChapters, setRestrictedChapters)}
                                                                className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                                            />
                                                            <span className="text-sm text-gray-700">{chapter.title}</span>
                                                            {chapter.topic && (
                                                                <span className="text-xs text-gray-500">({chapter.topic.title})</span>
                                                            )}
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Expiry Date and Notes */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Expiry Date (Optional)
                                    </label>
                                    <input
                                        type="date"
                                        value={expiresAt}
                                        onChange={(e) => setExpiresAt(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Access will be revoked after this date</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Notes (Optional)
                                    </label>
                                    <textarea
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        rows={3}
                                        maxLength={500}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="Add any notes about this restriction..."
                                    />
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    {editingId ? 'Update' : 'Restrict'} Access
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AccessControlManagement;
