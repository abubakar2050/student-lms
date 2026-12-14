import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Clock,
  CheckCircle,
  XCircle,
  ArrowLeft,
  ArrowRight,
  Flag,
  AlertCircle
} from 'lucide-react';
import quizService from '../services/quizService';
import authService from '../services/auth';

const QuizTaking = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [user, setUser] = useState(null);
  const [attemptsExceeded, setAttemptsExceeded] = useState(false);
  const [userAttempts, setUserAttempts] = useState(0);

  useEffect(() => {
    loadQuiz();
    checkAuth();
    checkUserAttempts();
  }, [quizId]);

  useEffect(() => {
    if (quiz && quiz.timeLimit > 0) {
      setTimeLeft(quiz.timeLimit * 60); // Convert minutes to seconds
    }
  }, [quiz]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && quiz) {
      handleSubmitQuiz(true); // Auto-submit when time runs out
    }
  }, [timeLeft]);

  const checkAuth = () => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData) {
      navigate('/login');
      return;
    }
    setUser(userData);
  };

  const checkUserAttempts = async () => {
    try {
      // Get user's previous attempts for this quiz
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${apiBase}/quiz-results/quiz/${quizId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('userToken') || localStorage.getItem('adminToken')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const attempts = data.data || [];
          setUserAttempts(attempts.length);

          // Check if user has exceeded max attempts
          if (quiz && attempts.length >= quiz.maxAttempts) {
            setAttemptsExceeded(true);
            setError(`You have already attempted this quiz the maximum number of times (${quiz.maxAttempts}). Please contact your instructor if you need additional attempts.`);
          }
        }
      }
    } catch (error) {
      console.error('Error checking user attempts:', error);
      // Don't set error here as it's not critical for quiz functionality
    }
  };

  const loadQuiz = async () => {
    try {
      setLoading(true);
      const response = await quizService.getQuiz(quizId);
      if (response.success) {
        console.log('Quiz loaded successfully:', response.data);
        console.log('Quiz questions:', response.data.questions);
        console.log('Quiz questions length:', response.data.questions ? response.data.questions.length : 'undefined');
        console.log('Quiz questions type:', typeof response.data.questions);
        setQuiz(response.data);
        // Initialize answers object
        const initialAnswers = {};
        if (response.data.questions && Array.isArray(response.data.questions)) {
          response.data.questions.forEach((question, index) => {
            initialAnswers[index] = '';
          });
        }
        setAnswers(initialAnswers);

        // Check user attempts after quiz is loaded
        await checkUserAttempts();
      } else {
        setError(response.message || 'Failed to load quiz');
      }
    } catch (error) {
      console.error('Error loading quiz:', error);
      setError(error.message || 'Failed to load quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionIndex, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionIndex]: answer
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitQuiz = async (autoSubmit = false) => {
    if (!autoSubmit) {
      setShowConfirmSubmit(true);
      return;
    }

    try {
      setIsSubmitting(true);

      const timeSpent = quiz.timeLimit * 60 - timeLeft; // in seconds
      const timeSpentMinutes = Math.round(timeSpent / 60);

      // Map answers to only send the text value to backend
      const formattedAnswers = {};
      Object.keys(answers).forEach(key => {
        const val = answers[key];
        formattedAnswers[key] = (val && typeof val === 'object') ? val.text : val;
      });

      const response = await quizService.submitQuiz(quizId, {
        answers: formattedAnswers,
        timeSpent: timeSpentMinutes
      });

      if (response.success) {
        navigate(`/quiz-result/${response.data.resultId}`);
      } else {
        setError('Failed to submit quiz');
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
      console.error('Error details:', {
        message: error.message,
        status: error.status,
        response: error.response
      });

      // Check if it's a maximum attempts error
      if (error.message && error.message.includes('Maximum attempts')) {
        setError(`You have already attempted this quiz the maximum number of times (${quiz.maxAttempts || 3}). Please contact your instructor if you need additional attempts.`);
      } else {
        setError(error.message || 'Failed to submit quiz');
      }
    } finally {
      setIsSubmitting(false);
      setShowConfirmSubmit(false);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getAnsweredCount = () => {
    return Object.values(answers).filter(answer => {
      if (answer && typeof answer === 'object') {
        return answer.text !== '';
      }
      return answer !== '';
    }).length;
  };

  const isQuestionAnswered = (index) => {
    const answer = answers[index];
    if (answer && typeof answer === 'object') {
      return answer.text !== '';
    }
    return answer !== '';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading quiz...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-red-600 mb-4">{error}</div>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-gray-600 mb-4">Quiz not found</div>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!quiz.questions || quiz.questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-gray-600 mb-4">No questions available in this quiz</div>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-gray-600 mb-4">Question not found</div>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">

            </div>

            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <span>Answered: {getAnsweredCount()}/{quiz.questions.length}</span>
              </div>

              {quiz.timeLimit > 0 && (
                <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${timeLeft < 300 ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                  <Clock className="h-4 w-4" />
                  <span>{formatTime(timeLeft)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quiz Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{quiz.title}</h1>
          <p className="text-gray-600 mb-4">{quiz.description}</p>

          <div className="flex items-center space-x-6 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <span>{quiz.questions.length} questions</span>
            </div>
            <div className="flex items-center space-x-1">
              <span>Attempts: {userAttempts}/{quiz.maxAttempts || 3}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>{quiz.timeLimit} minutes</span>
            </div>
            <div className="flex items-center space-x-1">
              <CheckCircle className="h-4 w-4" />
              <span>{quiz.passingScore}% to pass</span>
            </div>
          </div>

          {/* Attempt Warning */}
          {userAttempts > 0 && userAttempts < (quiz.maxAttempts || 3) && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-yellow-800">
                    <strong>Warning:</strong> This is attempt {userAttempts + 1} of {quiz.maxAttempts || 3}.
                    {userAttempts + 1 === (quiz.maxAttempts || 3) ? ' This is your final attempt!' : ` You have ${(quiz.maxAttempts || 3) - userAttempts - 1} attempt(s) remaining.`}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {!attemptsExceeded ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Question Navigation */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-4">
                <h3 className="font-medium text-gray-900 mb-3">Questions</h3>
                <div className="grid grid-cols-5 gap-2">
                  {quiz.questions.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentQuestionIndex(index)}
                      className={`w-8 h-8 rounded-full text-sm font-medium flex items-center justify-center ${index === currentQuestionIndex
                          ? 'bg-blue-600 text-white'
                          : isQuestionAnswered(index)
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Question Content */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm text-gray-500">
                      Question {currentQuestionIndex + 1} of {quiz.questions.length}
                    </span>
                    <span className="text-sm text-gray-500">
                      {currentQuestion.points || 1} point{(currentQuestion.points || 1) !== 1 ? 's' : ''}
                    </span>
                  </div>

                  <h2 className="text-lg font-medium text-gray-900 mb-4">
                    {currentQuestion.question}
                  </h2>
                </div>

                {/* Answer Options */}
                <div className="space-y-3">
                  {currentQuestion.type === 'multiple-choice' && (
                    currentQuestion.options.map((option, optionIndex) => {
                      const isSelected = typeof answers[currentQuestionIndex] === 'object' && answers[currentQuestionIndex] !== null
                        ? answers[currentQuestionIndex].selectedIndex === optionIndex
                        : answers[currentQuestionIndex] === option.text;

                      return (
                        <label
                          key={optionIndex}
                          className={`flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 ${isSelected
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200'
                            }`}
                        >
                          <input
                            type="radio"
                            name={`question-${currentQuestionIndex}`}
                            value={option.text}
                            checked={isSelected}
                            onChange={() => handleAnswerChange(currentQuestionIndex, { text: option.text, selectedIndex: optionIndex })}
                            className="sr-only"
                          />
                          <div className={`w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center ${isSelected
                              ? 'border-blue-500 bg-blue-500'
                              : 'border-gray-300'
                            }`}>
                            {isSelected && (
                              <div className="w-2 h-2 rounded-full bg-white"></div>
                            )}
                          </div>
                          <span className="text-gray-900">{option.text}</span>
                        </label>
                      );
                    })
                  )}
                </div>

                {/* Navigation Buttons */}
                <div className="flex items-center justify-between mt-8">
                  <button
                    onClick={handlePreviousQuestion}
                    disabled={currentQuestionIndex === 0}
                    className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Previous</span>
                  </button>

                  <div className="flex items-center space-x-3">
                    {currentQuestionIndex < quiz.questions.length - 1 ? (
                      <button
                        onClick={handleNextQuestion}
                        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        <span>Next</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleSubmitQuiz()}
                        className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                      >
                        <Flag className="h-4 w-4" />
                        <span>Submit Quiz</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Maximum Attempts Reached</h3>
            <p className="text-gray-600 mb-6">
              You have already attempted this quiz the maximum number of times ({quiz.maxAttempts || 3}).
              Please contact your instructor if you need additional attempts.
            </p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Back to Dashboard
              </button>

            </div>
          </div>
        )}
      </div>

      {/* Confirm Submit Modal */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-md w-full mx-4">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Submit Quiz</h3>
            </div>
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <AlertCircle className="h-6 w-6 text-yellow-500" />
                <p className="text-gray-700">
                  You have answered {getAnsweredCount()} out of {quiz.questions.length} questions.
                </p>
              </div>
              <p className="text-gray-600 mb-6">
                Are you sure you want to submit your quiz? You cannot change your answers after submission.
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowConfirmSubmit(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSubmitQuiz(true)}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizTaking;