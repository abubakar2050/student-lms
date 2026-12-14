import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    ChevronRight,
    BookOpen,
    Lock
} from 'lucide-react';
import courseService from '../services/courseService';
import apiService from '../services/api';

const PartView = () => {
    const { courseId, partId } = useParams();
    const navigate = useNavigate();
    const [part, setPart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [restrictions, setRestrictions] = useState({
        topics: [],
        parts: [],
        chapters: []
    });

    useEffect(() => {
        const initializeData = async () => {
            await Promise.all([
                loadPartData(),
                fetchRestrictions()
            ]);
        };

        initializeData();
    }, [courseId, partId]);

    const fetchRestrictions = async () => {
        try {
            const response = await apiService.get(`/access-control/my-permissions/${courseId}`);

            if (response.success && response.data) {
                setRestrictions({
                    topics: response.data.restrictedTopics || [],
                    parts: response.data.restrictedParts || [],
                    chapters: response.data.restrictedChapters || []
                });
            }
        } catch (error) {
            console.error('Error fetching restrictions:', error);
        }
    };

    const loadPartData = async () => {
        try {
            setLoading(true);
            // Fetch full course and find the part
            // Note: A dedicated getPart endpoint would be better, but this works with existing service
            const courseResponse = await courseService.getCourse(courseId);

            let courseData = null;
            if (courseResponse.success) {
                courseData = courseResponse.data;
            } else {
                // Fallback to public endpoint
                const publicResponse = await courseService.getPublicCourse(courseId);
                if (publicResponse.success) {
                    courseData = publicResponse.data;
                }
            }

            if (courseData && courseData.parts) {
                const foundPart = courseData.parts.find(p => p._id.toString() === partId.toString());
                if (foundPart) {
                    setPart(foundPart);
                } else {
                    console.error('Part not found in course');
                }
            }
        } catch (error) {
            console.error('Error loading part data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter topics based on restrictions
    const filteredTopics = part?.topics?.filter(
        topic => !restrictions.topics.map(id => id.toString()).includes(topic._id.toString())
    ) || [];

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D5AF72]"></div>
            </div>
        );
    }

    if (!part) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-xl font-bold text-gray-900">Part not found</h2>
                    <button onClick={() => navigate(`/course-access/${courseId}`)} className="mt-4 text-[#D5AF72]">
                        Back to Course
                    </button>
                </div>
            </div>
        );
    }

    // Check if this part itself is restricted!
    if (restrictions.parts.map(id => id.toString()).includes(partId.toString())) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <Lock className="h-12 w-12 text-red-500 mx-auto mb-2" />
                    <h2 className="text-xl font-bold text-gray-900">Access Restricted</h2>
                    <p className="text-gray-600 mt-2">You do not have access to this part.</p>
                    <button onClick={() => navigate(`/course-access/${courseId}`)} className="mt-4 text-[#D5AF72]">
                        Back to Course
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <button
                    onClick={() => navigate(`/course-access/${courseId}`)}
                    className="flex items-center text-gray-600 hover:text-[#D5AF72] mb-6"
                >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back to Course
                </button>

                <div className="bg-white rounded-xl shadow-md p-6 mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">{part.title}</h1>
                    {part.description && <p className="text-gray-600 mt-2">{part.description}</p>}
                </div>

                <h2 className="text-xl font-bold text-gray-900 mb-4">Topics</h2>

                <div className="space-y-4">
                    {filteredTopics.length > 0 ? (
                        filteredTopics.map((topic, index) => (
                            <div key={topic._id} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                                <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
                                    <h3 className="font-semibold text-gray-900">
                                        {index + 1}. {topic.title}
                                    </h3>
                                    {topic.description && (
                                        <p className="text-sm text-gray-500 mt-1">{topic.description}</p>
                                    )}
                                </div>

                                {/* Chapters List */}
                                <div className="divide-y divide-gray-100">
                                    {topic.chapters
                                        .filter(chapter => !restrictions.chapters.map(id => id.toString()).includes(chapter._id.toString()))
                                        .map((chapter, chapIndex) => (
                                            <button
                                                key={chapter._id}
                                                onClick={() => navigate(`/chapter/${chapter._id}`)}
                                                className="w-full flex items-center justify-between px-6 py-3 hover:bg-gray-50 transition-colors text-left"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="bg-blue-50 p-2 rounded-full">
                                                        <BookOpen className="w-4 h-4 text-blue-600" />
                                                    </div>
                                                    <span className="text-gray-700 font-medium">{chapter.title}</span>
                                                </div>
                                                <ChevronRight className="w-4 h-4 text-gray-400" />
                                            </button>
                                        ))}
                                    {topic.chapters.filter(c => !restrictions.chapters.map(id => id.toString()).includes(c._id.toString())).length === 0 && (
                                        <div className="px-6 py-3 text-sm text-gray-400 italic">
                                            No chapters available
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="bg-white rounded-lg p-6 text-center text-gray-500">
                            No topics available in this part.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PartView;
