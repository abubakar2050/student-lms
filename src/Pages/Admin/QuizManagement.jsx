import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, FileQuestion, Clock, Users, ChevronDown, ChevronRight } from 'lucide-react';
import { toast } from 'react-toastify';
import { useSearchParams, useNavigate } from 'react-router-dom';
import quizService from '../../services/quizService';
import courseService from '../../services/courseService';
import chapterService from '../../services/chapterService';
import partService from '../../services/partService';
import topicService from '../../services/topicService';
import apiService from '../../services/api';

const QuizManagement = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedChapter, setSelectedChapter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [expandedQuizzes, setExpandedQuizzes] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [creatingQuiz, setCreatingQuiz] = useState(false);
  const [addingQuestion, setAddingQuestion] = useState(false);
  const [showEditQuestionModal, setShowEditQuestionModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [showEditQuizModal, setShowEditQuizModal] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(false);

  // State for real data
  const [courses, setCourses] = useState([]);
  const [parts, setParts] = useState([]);
  const [topics, setTopics] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [quizChapters, setQuizChapters] = useState([]);  // Chapters for dropdown (filtered by topic)
  const [quizzes, setQuizzes] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0
  });

  const [newQuiz, setNewQuiz] = useState({
    title: '',
    description: '',
    course: '',
    part: '',
    topic: '',
    chapter: '',
    timeLimit: 30,
    passingScore: 70,
    maxAttempts: 3
  });

  const [newQuestion, setNewQuestion] = useState({
    question: '',
    type: 'multiple-choice',
    options: [
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false }
    ],
    correctAnswer: '',
    explanation: '',
    legalReasoning: '',
    points: 1
  });

  const [editQuestion, setEditQuestion] = useState({
    question: '',
    type: 'multiple-choice',
    options: [
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false }
    ],
    correctAnswer: '',
    explanation: '',
    legalReasoning: '',
    points: 1
  });

  const [editQuiz, setEditQuiz] = useState({
    title: '',
    description: '',
    course: '',
    part: '',
    topic: '',
    chapter: '',
    timeLimit: 30,
    passingScore: 70,
    maxAttempts: 3
  });

  // Handle URL parameters for pre-selecting chapter
  useEffect(() => {
    const chapterParam = searchParams.get('chapter');
    if (chapterParam && courses.length > 0 && !loading) { // Wait for courses to load and not loading
      let isMounted = true;

      // Load chapter details to get course ID
      chapterService.getChapterAdmin(chapterParam)
        .then(response => {
          if (!isMounted) return;

          if (response.success && response.data) {
            const chapterData = response.data;
            const courseId = chapterData.course?._id || chapterData.course;
            const partId = chapterData.part?._id || chapterData.part || '';
            const topicId = chapterData.topic?._id || chapterData.topic || '';

            console.log('Loading quiz for chapter:', chapterParam, 'Course:', courseId, 'Part:', partId, 'Topic:', topicId);

            // Update states
            setSelectedCourse(courseId);
            setSelectedChapter(chapterParam);
            setNewQuiz(prev => ({
              ...prev,
              course: courseId,
              part: partId,
              topic: topicId,
              chapter: chapterParam
            }));

            // Cascading loads trigger automatically via useEffect
          }
        })
        .then(() => {
          if (!isMounted) return;

          // Open the create modal after everything is loaded
          console.log('Opening create modal');
          setShowCreateModal(true);

          // Remove the URL parameter after a short delay
          setTimeout(() => {
            if (isMounted) {
              setSearchParams({});
            }
          }, 500);
        })
        .catch(error => {
          console.error('Error loading chapter:', error);
          toast.error('Failed to load chapter information');
        });

      return () => {
        isMounted = false;
      };
    }
  }, [searchParams, courses, loading]);

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, [currentPage]);

  // Load chapters when course changes (for filter)
  useEffect(() => {
    if (selectedCourse) {
      loadChapters(selectedCourse);
    } else {
      setChapters([]);
    }
  }, [selectedCourse]);

  // --- Cascading Logic for Create Quiz ---
  // Load parts when course changes
  useEffect(() => {
    if (newQuiz.course) {
      loadParts(newQuiz.course);
    } else {
      setParts([]);
    }
  }, [newQuiz.course]);

  // Load topics when part changes
  useEffect(() => {
    if (newQuiz.part) {
      loadTopics(newQuiz.part);
    } else {
      setTopics([]);
    }
  }, [newQuiz.part]);

  // Load chapters when topic changes
  useEffect(() => {
    if (newQuiz.topic) {
      loadChaptersByTopic(newQuiz.topic);
    } else {
      setQuizChapters([]);
    }
  }, [newQuiz.topic]);


  // --- Cascading Logic for Edit Quiz ---
  // Load parts when course changes
  useEffect(() => {
    if (editQuiz.course) {
      loadParts(editQuiz.course);
      // Don't reset child fields immediately if we are setting initial values
      // But for manual changes we might want to. 
      // For simplicity, we are just loading data here.
    } else {
      setParts([]);
    }
  }, [editQuiz.course]);

  // Load topics when part changes
  useEffect(() => {
    if (editQuiz.part) {
      loadTopics(editQuiz.part);
    } else {
      setTopics([]);
    }
  }, [editQuiz.part]);

  // Load chapters when topic changes
  useEffect(() => {
    if (editQuiz.topic) {
      loadChaptersByTopic(editQuiz.topic);
    } else {
      setQuizChapters([]);
    }
  }, [editQuiz.topic]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Loading data...');

      // Load courses and quizzes in parallel
      const [coursesResponse, quizzesResponse] = await Promise.all([
        courseService.getCourses({ status: 'all' }),
        quizService.getQuizzes({ page: currentPage, limit: 10 })
      ]);

      console.log('Courses response:', coursesResponse);
      console.log('Quizzes response:', quizzesResponse);

      if (coursesResponse?.success) {
        setCourses(coursesResponse.data?.courses || coursesResponse.data || []);
      } else {
        console.error('Courses response failed:', coursesResponse);
      }

      if (quizzesResponse?.success) {
        const quizzesData = quizzesResponse.data?.data || quizzesResponse.data || [];
        setQuizzes(quizzesData);
        setPagination(quizzesResponse.data?.pagination || quizzesResponse.pagination || {
          current: currentPage,
          pages: 1,
          total: quizzesData.length
        });
      } else {
        console.error('Quizzes response failed:', quizzesResponse);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load data. Please try again.');
      toast.error('Failed to load data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadChapters = async (courseId) => {
    try {
      const response = await chapterService.getChaptersByCourseAdmin(courseId);
      if (response.success) {
        setChapters(response.data || []);
      }
    } catch (error) {
      console.error('Error loading chapters:', error);
      setChapters([]);
    }
  };

  const loadParts = async (courseId) => {
    try {
      const response = await partService.getPartsByCourse(courseId);
      if (response.success) {
        setParts(response.data || []);
      }
    } catch (error) {
      console.error('Error loading parts:', error);
      setParts([]);
    }
  };

  const loadTopics = async (partId) => {
    try {
      const response = await topicService.getTopicsByPart(partId);
      if (response.success) {
        setTopics(response.data || []);
      }
    } catch (error) {
      console.error('Error loading topics:', error);
      setTopics([]);
    }
  };

  const loadChaptersByTopic = async (topicId) => {
    try {
      const response = await apiService.get(`/chapters/topic/${topicId}`);
      if (response.success) {
        setQuizChapters(response.data || []);
      } else {
        setQuizChapters([]);
      }
    } catch (error) {
      console.error('Error loading chapters by topic:', error);
      setQuizChapters([]);
    }
  };

  const filteredQuizzes = selectedCourse
    ? quizzes.filter(quiz => quiz.course && quiz.course._id === selectedCourse)
    : quizzes;

  const toggleQuizExpansion = (quizId) => {
    const newExpanded = new Set(expandedQuizzes);
    if (newExpanded.has(quizId)) {
      newExpanded.delete(quizId);
    } else {
      newExpanded.add(quizId);
    }
    setExpandedQuizzes(newExpanded);
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    try {
      setCreatingQuiz(true);
      setError(null);

      const response = await quizService.createQuiz(newQuiz);
      if (response.success) {
        setQuizzes([response.data, ...quizzes]);
        setNewQuiz({
          title: '',
          description: '',
          course: '',
          chapter: '',
          timeLimit: 30,
          passingScore: 70,
          maxAttempts: 3
        });
        setShowCreateModal(false);
        setError(null);

        // If created from chapter content page, redirect back
        toast.success('Quiz created successfully!');

        // Small delay to show success message
        setTimeout(() => {
          if (newQuiz.chapter) {
            navigate(`/admin/chapters/${newQuiz.chapter}/content`);
          }
        }, 500);
      }
    } catch (error) {
      console.error('Error creating quiz:', error);
      setError(`Failed to create quiz: ${error.message}`);
    } finally {
      setCreatingQuiz(false);
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    try {
      setAddingQuestion(true);
      setError(null);

      // Validate question data
      if (!newQuestion.question.trim()) {
        setError('Question text is required');
        return;
      }

      if (newQuestion.type === 'multiple-choice') {
        const hasValidOptions = newQuestion.options.some(option => option.text.trim());
        const hasCorrectAnswer = newQuestion.options.some(option => option.isCorrect);

        if (!hasValidOptions) {
          setError('At least one option is required');
          return;
        }

        if (!hasCorrectAnswer) {
          setError('Please select a correct answer');
          return;
        }
      }

      // Filter out empty options for multiple choice questions
      const questionData = {
        ...newQuestion,
        options: newQuestion.type === 'multiple-choice'
          ? newQuestion.options.filter(option => option.text.trim())
          : newQuestion.options
      };

      console.log('Adding question:', questionData);
      const response = await quizService.addQuestion(selectedQuiz._id, questionData);

      if (response.success) {
        setQuizzes(quizzes.map(quiz =>
          quiz._id === selectedQuiz._id ? response.data : quiz
        ));
        setNewQuestion({
          question: '',
          type: 'multiple-choice',
          options: [
            { text: '', isCorrect: false },
            { text: '', isCorrect: false },
            { text: '', isCorrect: false },
            { text: '', isCorrect: false },
            { text: '', isCorrect: false }
          ],
          correctAnswer: '',
          explanation: '',
          legalReasoning: '',
          points: 1
        });
        setShowQuestionModal(false);
        setError(null);
      }
    } catch (error) {
      console.error('Error adding question:', error);
      setError(`Failed to add question: ${error.message}`);
    } finally {
      setAddingQuestion(false);
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    const quiz = quizzes.find(q => q._id === quizId);
    const quizName = quiz ? quiz.title : 'this quiz';

    toast.warning(
      <div>
        <p className="font-semibold">Delete Quiz</p>
        <p className="text-sm mt-1">Are you sure you want to delete "{quizName}"? This action cannot be undone.</p>
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => {
              toast.dismiss();
              confirmDeleteQuiz(quizId);
            }}
            className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
          >
            Delete
          </button>
          <button
            onClick={() => toast.dismiss()}
            className="px-3 py-1 bg-gray-300 text-gray-700 text-sm rounded hover:bg-gray-400"
          >
            Cancel
          </button>
        </div>
      </div>,
      {
        autoClose: false,
        closeOnClick: false,
        draggable: false,
        closeButton: false,
      }
    );
  };

  const confirmDeleteQuiz = async (quizId) => {
    try {
      const response = await quizService.deleteQuiz(quizId);
      if (response.success) {
        setQuizzes(quizzes.filter(quiz => quiz._id !== quizId));
        toast.success('Quiz deleted successfully!');
      }
    } catch (error) {
      console.error('Error deleting quiz:', error);
      setError('Failed to delete quiz. Please try again.');
      toast.error('Failed to delete quiz. Please try again.');
    }
  };

  const handleDeleteQuestion = async (quizId, questionId) => {
    const quiz = quizzes.find(q => q._id === quizId);
    const question = quiz?.questions?.find(q => q._id === questionId);
    const questionText = question ? question.question.substring(0, 50) + '...' : 'this question';

    toast.warning(
      <div>
        <p className="font-semibold">Delete Question</p>
        <p className="text-sm mt-1">Are you sure you want to delete "{questionText}"?</p>
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => {
              toast.dismiss();
              confirmDeleteQuestion(quizId, questionId);
            }}
            className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
          >
            Delete
          </button>
          <button
            onClick={() => toast.dismiss()}
            className="px-3 py-1 bg-gray-300 text-gray-700 text-sm rounded hover:bg-gray-400"
          >
            Cancel
          </button>
        </div>
      </div>,
      {
        autoClose: false,
        closeOnClick: false,
        draggable: false,
        closeButton: false,
      }
    );
  };

  const confirmDeleteQuestion = async (quizId, questionId) => {
    try {
      const response = await quizService.deleteQuestion(quizId, questionId);
      if (response.success) {
        setQuizzes(quizzes.map(quiz =>
          quiz._id === quizId ? response.data : quiz
        ));
        toast.success('Question deleted successfully!');
      }
    } catch (error) {
      console.error('Error deleting question:', error);
      setError('Failed to delete question. Please try again.');
      toast.error('Failed to delete question. Please try again.');
    }
  };

  const toggleQuizStatus = async (quizId, currentStatus) => {
    try {
      const isPublished = currentStatus !== 'Published';
      const response = await quizService.toggleQuizStatus(quizId, isPublished);
      if (response.success) {
        setQuizzes(quizzes.map(quiz =>
          quiz._id === quizId ? response.data : quiz
        ));
      }
    } catch (error) {
      console.error('Error toggling quiz status:', error);
      setError('Failed to update quiz status. Please try again.');
    }
  };

  const handleEditQuestion = (quiz, question) => {
    setSelectedQuiz(quiz);
    setSelectedQuestion(question);

    // Convert question data to edit format
    const questionData = {
      question: question.question,
      type: question.type,
      options: question.options ?
        [
          ...question.options,
          ...Array(Math.max(0, 5 - question.options.length)).fill({ text: '', isCorrect: false })
        ].slice(0, 5) :
        [
          { text: '', isCorrect: false },
          { text: '', isCorrect: false },
          { text: '', isCorrect: false },
          { text: '', isCorrect: false },
          { text: '', isCorrect: false }
        ],
      correctAnswer: question.correctAnswer || '',
      explanation: question.explanation || '',
      legalReasoning: question.legalReasoning || '',
      points: question.points || 1
    };

    setEditQuestion(questionData);
    setShowEditQuestionModal(true);
  };

  const handleUpdateQuestion = async (e) => {
    e.preventDefault();
    try {
      setEditingQuestion(true);
      setError(null);

      // Validate question data
      if (!editQuestion.question.trim()) {
        setError('Question text is required');
        return;
      }

      if (editQuestion.type === 'multiple-choice') {
        const hasValidOptions = editQuestion.options.some(option => option.text.trim());
        const hasCorrectAnswer = editQuestion.options.some(option => option.isCorrect);

        if (!hasValidOptions) {
          setError('At least one option is required');
          return;
        }

        if (!hasCorrectAnswer) {
          setError('Please select a correct answer');
          return;
        }
      }

      // Filter out empty options for multiple choice questions
      const questionData = {
        ...editQuestion,
        options: editQuestion.type === 'multiple-choice'
          ? editQuestion.options.filter(option => option.text.trim())
          : editQuestion.options
      };

      console.log('Updating question:', questionData);
      const response = await quizService.updateQuestion(selectedQuiz._id, selectedQuestion._id, questionData);

      if (response.success) {
        setQuizzes(quizzes.map(quiz =>
          quiz._id === selectedQuiz._id ? response.data : quiz
        ));
        setShowEditQuestionModal(false);
        setError(null);
      }
    } catch (error) {
      console.error('Error updating question:', error);
      setError(`Failed to update question: ${error.message}`);
    } finally {
      setEditingQuestion(false);
    }
  };

  const handleEditQuiz = (quiz) => {
    setSelectedQuiz(quiz);

    // Convert quiz data to edit format
    const quizData = {
      title: quiz.title,
      description: quiz.description,
      course: quiz.course?._id || quiz.course,
      part: quiz.part?._id || quiz.part || '',
      topic: quiz.topic?._id || quiz.topic || '',
      chapter: quiz.chapter?._id || quiz.chapter,
      timeLimit: quiz.timeLimit,
      passingScore: quiz.passingScore,
      maxAttempts: quiz.maxAttempts || 3
    };

    setEditQuiz(quizData);
    setShowEditQuizModal(true);
  };

  const handleUpdateQuiz = async (e) => {
    e.preventDefault();
    try {
      setEditingQuiz(true);
      setError(null);

      const response = await quizService.updateQuiz(selectedQuiz._id, editQuiz);
      if (response.success) {
        setQuizzes(quizzes.map(quiz =>
          quiz._id === selectedQuiz._id ? response.data : quiz
        ));
        setShowEditQuizModal(false);
        setError(null);
      }
    } catch (error) {
      console.error('Error updating quiz:', error);
      setError(`Failed to update quiz: ${error.message}`);
    } finally {
      setEditingQuiz(false);
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg text-gray-600">Loading quizzes...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
          <button
            onClick={() => setError(null)}
            className="float-right text-red-700 hover:text-red-900"
          >
            ×
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quiz Management</h1>
          <p className="text-gray-600">Create and manage quizzes for your courses</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>Create Quiz</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">Filter by Course:</label>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Courses</option>
            {courses.map(course => (
              <option key={course._id || course.id} value={course._id || course.id}>{course.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Quizzes List */}
      <div className="space-y-4">
        {filteredQuizzes.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <FileQuestion className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-2 text-gray-500">No quizzes found.</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Create First Quiz
            </button>
          </div>
        ) : (
          filteredQuizzes.map((quiz) => (
            <div key={quiz._id || quiz.id} className="bg-white rounded-lg shadow">
              {/* Quiz Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => toggleQuizExpansion(quiz._id || quiz.id)}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      {expandedQuizzes.has(quiz._id || quiz.id) ? (
                        <ChevronDown className="h-5 w-5" />
                      ) : (
                        <ChevronRight className="h-5 w-5" />
                      )}
                    </button>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{quiz.title}</h3>
                      <p className="text-gray-600 text-sm">{quiz.description}</p>
                      <div className="flex items-center mt-2 space-x-4 text-sm text-gray-500">
                        <span>{quiz.course?.title || 'Unknown Course'}</span>
                        <span>•</span>
                        <span>{quiz.chapter?.title || 'Unknown Chapter'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right text-sm text-gray-500">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                          <FileQuestion className="h-4 w-4 mr-1" />
                          {quiz.questions.length} questions
                        </div>
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          {quiz.timeLimit} min
                        </div>
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-1" />
                          {quiz.maxAttempts} max attempts
                        </div>
                      </div>
                      <div className="mt-1">
                        Total: {quiz.totalPoints} points • Pass: {quiz.passingScore}%
                      </div>
                    </div>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${quiz.isPublished
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                      }`}>
                      {quiz.isPublished ? 'Published' : 'Draft'}
                    </span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEditQuiz(quiz)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="Edit quiz"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteQuiz(quiz._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => toggleQuizStatus(quiz._id, quiz.isPublished ? 'Published' : 'Draft')}
                        className={`px-3 py-1 text-xs font-medium rounded-full ${quiz.isPublished
                          ? 'bg-red-100 text-red-800 hover:bg-red-200'
                          : 'bg-green-100 text-green-800 hover:bg-green-200'
                          }`}
                      >
                        {quiz.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quiz Questions */}
              {expandedQuizzes.has(quiz._id || quiz.id) && (
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-md font-medium text-gray-900">Questions</h4>
                    <button
                      onClick={() => {
                        setSelectedQuiz(quiz);
                        setShowQuestionModal(true);
                      }}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      + Add Question
                    </button>
                  </div>

                  {quiz.questions.length === 0 ? (
                    <p className="text-gray-500 text-sm">No questions added yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {quiz.questions.map((question, index) => (
                        <div key={question._id || question.id || index} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <span className="text-sm font-medium text-gray-500">Q{index + 1}.</span>
                                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                  {question.points} points
                                </span>
                              </div>
                              <p className="text-sm font-medium text-gray-900 mb-3">{question.question}</p>

                              {question.type === 'multiple-choice' && (
                                <div className="space-y-1">
                                  {question.options.map((option, optionIndex) => (
                                    <div key={option._id || optionIndex} className={`text-sm p-2 rounded ${option.isCorrect
                                      ? 'bg-green-50 text-green-800 border border-green-200'
                                      : 'bg-gray-50 text-gray-700'
                                      }`}>
                                      {String.fromCharCode(65 + optionIndex)}. {option.text}
                                      {option.isCorrect && (
                                        <span className="ml-2 text-green-600 font-medium">✓ Correct</span>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center space-x-2 ml-4">
                              <button
                                onClick={() => handleEditQuestion(quiz, question)}
                                className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                                title="Edit question"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteQuestion(quiz._id, question._id)}
                                className="p-1 text-red-600 hover:bg-red-100 rounded"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Create Quiz Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Create New Quiz</h3>
                  <p className="text-sm text-gray-600 mt-1">Fill in the details to create a new quiz</p>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  disabled={creatingQuiz}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6">
              <form onSubmit={handleCreateQuiz} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quiz Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newQuiz.title}
                      onChange={(e) => setNewQuiz({ ...newQuiz, title: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="Enter quiz title..."
                      disabled={creatingQuiz}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={newQuiz.description}
                      onChange={(e) => setNewQuiz({ ...newQuiz, description: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                      placeholder="Describe what this quiz covers..."
                      disabled={creatingQuiz}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Course <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newQuiz.course}
                      onChange={(e) => {
                        setNewQuiz({ ...newQuiz, course: e.target.value, part: '', topic: '', chapter: '' });
                      }}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      disabled={creatingQuiz}
                    >
                      <option value="">Select Course</option>
                      {courses.map(course => (
                        <option key={course._id} value={course._id}>{course.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Part <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newQuiz.part}
                      onChange={(e) => {
                        setNewQuiz({ ...newQuiz, part: e.target.value, topic: '', chapter: '' });
                      }}
                      disabled={!newQuiz.course || creatingQuiz}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 transition-colors"
                    >
                      <option value="">Select Part</option>
                      {parts.map(part => (
                        <option key={part._id} value={part._id}>{part.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Topic <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newQuiz.topic}
                      onChange={(e) => {
                        setNewQuiz({ ...newQuiz, topic: e.target.value, chapter: '' });
                      }}
                      disabled={!newQuiz.part || creatingQuiz}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 transition-colors"
                    >
                      <option value="">Select Topic</option>
                      {topics.map(topic => (
                        <option key={topic._id} value={topic._id}>{topic.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Chapter <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={newQuiz.chapter}
                      onChange={(e) => setNewQuiz({ ...newQuiz, chapter: e.target.value })}
                      disabled={!newQuiz.topic || creatingQuiz}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 transition-colors"
                    >
                      <option value="">Select Chapter</option>
                      {quizChapters.map(chapter => (
                        <option key={chapter._id} value={chapter._id}>{chapter.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Time Limit (minutes) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        max="300"
                        value={newQuiz.timeLimit}
                        onChange={(e) => setNewQuiz({ ...newQuiz, timeLimit: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        placeholder="30"
                        disabled={creatingQuiz}
                      />
                      <p className="text-xs text-gray-500 mt-1">Maximum 300 minutes</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Passing Score (%) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        max="100"
                        value={newQuiz.passingScore}
                        onChange={(e) => setNewQuiz({ ...newQuiz, passingScore: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        placeholder="70"
                        disabled={creatingQuiz}
                      />
                      <p className="text-xs text-gray-500 mt-1">Percentage required to pass</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Maximum Attempts <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        max="100"
                        value={newQuiz.maxAttempts}
                        onChange={(e) => setNewQuiz({ ...newQuiz, maxAttempts: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        placeholder="3"
                        disabled={creatingQuiz}
                      />
                      <p className="text-xs text-gray-500 mt-1">Attempts allowed for students</p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-6 py-3 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    disabled={creatingQuiz}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={creatingQuiz}
                  >
                    {creatingQuiz ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Creating Quiz...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        <span>Create Quiz</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add Question Modal */}
      {showQuestionModal && selectedQuiz && (
        <div className="fixed inset-0 bg-black/50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Add Question</h3>
                  <p className="text-sm text-gray-600 mt-1">Add a new question to "{selectedQuiz.title}"</p>
                </div>
                <button
                  onClick={() => setShowQuestionModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  disabled={addingQuestion}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6">
              <form onSubmit={handleAddQuestion} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Question <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={newQuestion.question}
                      onChange={(e) => setNewQuestion({ ...newQuestion, question: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                      placeholder="Enter your question here..."
                      disabled={addingQuestion}
                    />
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Question Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={newQuestion.type}
                        onChange={(e) => setNewQuestion({ ...newQuestion, type: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        disabled={addingQuestion}
                      >
                        <option value="multiple-choice">Multiple Choice</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Points <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        max="100"
                        value={newQuestion.points}
                        onChange={(e) => setNewQuestion({ ...newQuestion, points: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        placeholder="1"
                        disabled={addingQuestion}
                      />
                      <p className="text-xs text-gray-500 mt-1">Points for this question</p>
                    </div>
                  </div>
                </div>

                {newQuestion.type === 'multiple-choice' && (
                  <div className="bg-gray-50 rounded-lg p-6">
                    <label className="block text-sm font-medium text-gray-700 mb-4">
                      Answer Options <span className="text-red-500">*</span>
                    </label>
                    <div className="space-y-3">
                      {newQuestion.options.map((option, index) => (
                        <div key={option._id || index} className="flex items-center space-x-3 p-3 bg-white rounded-lg border border-gray-200">
                          <input
                            type="radio"
                            name="correctAnswer"
                            checked={option.isCorrect}
                            onChange={() => {
                              const newOptions = newQuestion.options.map((opt, i) => ({
                                ...opt,
                                isCorrect: i === index
                              }));
                              setNewQuestion({ ...newQuestion, options: newOptions });
                            }}
                            className="text-blue-600 focus:ring-blue-500"
                            disabled={addingQuestion}
                          />
                          <span className="text-sm font-medium text-gray-700 w-6">
                            {String.fromCharCode(65 + index)}.
                          </span>
                          <input
                            type="text"
                            required
                            value={option.text}
                            onChange={(e) => {
                              const newOptions = [...newQuestion.options];
                              newOptions[index] = { ...newOptions[index], text: e.target.value };
                              setNewQuestion({ ...newQuestion, options: newOptions });
                            }}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            placeholder={`Option ${String.fromCharCode(65 + index)}`}
                            disabled={addingQuestion}
                          />
                          {option.isCorrect && (
                            <span className="text-green-600 text-sm font-medium">✓ Correct</span>
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-3">Select the correct answer by clicking the radio button</p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Legal Reasoning
                  </label>
                  <textarea
                    rows={4}
                    value={newQuestion.legalReasoning}
                    onChange={(e) => setNewQuestion({ ...newQuestion, legalReasoning: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                    placeholder="Enter legal reasoning for this question that will be shown to students after they submit the quiz..."
                    disabled={addingQuestion}
                  />
                  <p className="text-xs text-gray-500 mt-1">This will be displayed to students after they submit the quiz</p>
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowQuestionModal(false)}
                    className="px-6 py-3 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    disabled={addingQuestion}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={addingQuestion}
                  >
                    {addingQuestion ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Adding Question...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        <span>Add Question</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Question Modal */}
      {showEditQuestionModal && selectedQuiz && selectedQuestion && (
        <div className="fixed inset-0 bg-black/50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Edit Question</h3>
                  <p className="text-sm text-gray-600 mt-1">Update question in "{selectedQuiz.title}"</p>
                </div>
                <button
                  onClick={() => setShowEditQuestionModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  disabled={editingQuestion}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6">
              <form onSubmit={handleUpdateQuestion} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Question <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={editQuestion.question}
                      onChange={(e) => setEditQuestion({ ...editQuestion, question: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                      placeholder="Enter your question here..."
                      disabled={editingQuestion}
                    />
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Question Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={editQuestion.type}
                        onChange={(e) => setEditQuestion({ ...editQuestion, type: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        disabled={editingQuestion}
                      >
                        <option value="multiple-choice">Multiple Choice</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Points <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        max="100"
                        value={editQuestion.points}
                        onChange={(e) => setEditQuestion({ ...editQuestion, points: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        placeholder="1"
                        disabled={editingQuestion}
                      />
                      <p className="text-xs text-gray-500 mt-1">Points for this question</p>
                    </div>
                  </div>
                </div>

                {editQuestion.type === 'multiple-choice' && (
                  <div className="bg-gray-50 rounded-lg p-6">
                    <label className="block text-sm font-medium text-gray-700 mb-4">
                      Answer Options <span className="text-red-500">*</span>
                    </label>
                    <div className="space-y-3">
                      {editQuestion.options.map((option, index) => (
                        <div key={option._id || index} className="flex items-center space-x-3 p-3 bg-white rounded-lg border border-gray-200">
                          <input
                            type="radio"
                            name="correctAnswer"
                            checked={option.isCorrect}
                            onChange={() => {
                              const newOptions = editQuestion.options.map((opt, i) => ({
                                ...opt,
                                isCorrect: i === index
                              }));
                              setEditQuestion({ ...editQuestion, options: newOptions });
                            }}
                            className="text-blue-600 focus:ring-blue-500"
                            disabled={editingQuestion}
                          />
                          <span className="text-sm font-medium text-gray-700 w-6">
                            {String.fromCharCode(65 + index)}.
                          </span>
                          <input
                            type="text"
                            required
                            value={option.text}
                            onChange={(e) => {
                              const newOptions = [...editQuestion.options];
                              newOptions[index] = { ...newOptions[index], text: e.target.value };
                              setEditQuestion({ ...editQuestion, options: newOptions });
                            }}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            placeholder={`Option ${String.fromCharCode(65 + index)}`}
                            disabled={editingQuestion}
                          />
                          {option.isCorrect && (
                            <span className="text-green-600 text-sm font-medium">✓ Correct</span>
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-3">Select the correct answer by clicking the radio button</p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Legal Reasoning
                  </label>
                  <textarea
                    rows={4}
                    value={editQuestion.legalReasoning}
                    onChange={(e) => setEditQuestion({ ...editQuestion, legalReasoning: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                    placeholder="Enter legal reasoning for this question that will be shown to students after they submit the quiz..."
                    disabled={editingQuestion}
                  />
                  <p className="text-xs text-gray-500 mt-1">This will be displayed to students after they submit the quiz</p>
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowEditQuestionModal(false)}
                    className="px-6 py-3 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    disabled={editingQuestion}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={editingQuestion}
                  >
                    {editingQuestion ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Updating Question...</span>
                      </>
                    ) : (
                      <>
                        <Edit className="h-4 w-4" />
                        <span>Update Question</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Quiz Modal */}
      {showEditQuizModal && selectedQuiz && (
        <div className="fixed inset-0 bg-black/50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Edit Quiz</h3>
                  <p className="text-sm text-gray-600 mt-1">Update quiz details and settings</p>
                </div>
                <button
                  onClick={() => setShowEditQuizModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  disabled={editingQuiz}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6">
              <form onSubmit={handleUpdateQuiz} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quiz Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editQuiz.title}
                      onChange={(e) => setEditQuiz({ ...editQuiz, title: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="Enter quiz title..."
                      disabled={editingQuiz}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={editQuiz.description}
                      onChange={(e) => setEditQuiz({ ...editQuiz, description: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                      placeholder="Describe what this quiz covers..."
                      disabled={editingQuiz}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Course <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={editQuiz.course}
                      onChange={(e) => {
                        setEditQuiz({ ...editQuiz, course: e.target.value, part: '', topic: '', chapter: '' });
                      }}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      disabled={editingQuiz}
                    >
                      <option value="">Select Course</option>
                      {courses.map(course => (
                        <option key={course._id} value={course._id}>{course.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Part <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={editQuiz.part}
                      onChange={(e) => {
                        setEditQuiz({ ...editQuiz, part: e.target.value, topic: '', chapter: '' });
                      }}
                      disabled={!editQuiz.course || editingQuiz}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 transition-colors"
                    >
                      <option value="">Select Part</option>
                      {parts.map(part => (
                        <option key={part._id} value={part._id}>{part.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Topic <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={editQuiz.topic}
                      onChange={(e) => {
                        setEditQuiz({ ...editQuiz, topic: e.target.value, chapter: '' });
                      }}
                      disabled={!editQuiz.part || editingQuiz}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 transition-colors"
                    >
                      <option value="">Select Topic</option>
                      {topics.map(topic => (
                        <option key={topic._id} value={topic._id}>{topic.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Chapter <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={editQuiz.chapter}
                      onChange={(e) => setEditQuiz({ ...editQuiz, chapter: e.target.value })}
                      disabled={!editQuiz.topic || editingQuiz}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 transition-colors"
                    >
                      <option value="">Select Chapter</option>
                      {quizChapters.map(chapter => (
                        <option key={chapter._id} value={chapter._id}>{chapter.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Time Limit (minutes) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        max="300"
                        value={editQuiz.timeLimit}
                        onChange={(e) => setEditQuiz({ ...editQuiz, timeLimit: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        placeholder="30"
                        disabled={editingQuiz}
                      />
                      <p className="text-xs text-gray-500 mt-1">Maximum 300 minutes</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Passing Score (%) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        max="100"
                        value={editQuiz.passingScore}
                        onChange={(e) => setEditQuiz({ ...editQuiz, passingScore: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        placeholder="70"
                        disabled={editingQuiz}
                      />
                      <p className="text-xs text-gray-500 mt-1">Percentage required to pass</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Maximum Attempts <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        max="100"
                        value={editQuiz.maxAttempts}
                        onChange={(e) => setEditQuiz({ ...editQuiz, maxAttempts: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        placeholder="3"
                        disabled={editingQuiz}
                      />
                      <p className="text-xs text-gray-500 mt-1">Attempts allowed for students</p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowEditQuizModal(false)}
                    className="px-6 py-3 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    disabled={editingQuiz}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={editingQuiz}
                  >
                    {editingQuiz ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Updating Quiz...</span>
                      </>
                    ) : (
                      <>
                        <Edit className="h-4 w-4" />
                        <span>Update Quiz</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 rounded-lg shadow">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === pagination.pages}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing{' '}
                <span className="font-medium">{(currentPage - 1) * 10 + 1}</span>
                {' '}to{' '}
                <span className="font-medium">
                  {Math.min(currentPage * 10, pagination.total)}
                </span>
                {' '}of{' '}
                <span className="font-medium">{pagination.total}</span>
                {' '}quizzes
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                  const page = i + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${currentPage === page
                        ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                        : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                    >
                      {page}
                    </button>
                  );
                })}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === pagination.pages}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizManagement;
