import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Award, 
  ArrowLeft,
  BarChart3,
  RefreshCw,
  Trophy,
  Target
} from 'lucide-react';
import quizService from '../services/quizService';

const QuizResult = () => {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadQuizResult();
  }, [resultId]);

  const loadQuizResult = async () => {
    try {
      setLoading(true);
      const response = await quizService.getQuizResult(resultId);
      if (response.success) {
        setResult(response.data);
      } else {
        setError('Failed to load quiz result');
      }
    } catch (error) {
      console.error('Error loading quiz result:', error);
      setError('Failed to load quiz result');
    } finally {
      setLoading(false);
    }
  };

  const handleRetakeQuiz = () => {
    if (result.quiz?._id) {
      navigate(`/quiz/${result.quiz._id}`);
    }
  };

  const handleBackToCourse = () => {
    if (result.course?._id) {
      navigate(`/course-access/${result.course._id}`);
    } else {
      navigate('/dashboard');
    }
  };

  const handleViewHistory = () => {
    if (result.course?._id) {
      navigate(`/quiz-history/${result.course._id}`);
    } else {
      navigate('/dashboard');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading quiz result...</div>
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

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Quiz result not found</div>
      </div>
    );
  }

  const correctAnswers = result.answers.filter(answer => answer.isCorrect).length;
  const totalQuestions = result.answers.length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
             
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleViewHistory}
                className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                <BarChart3 className="h-4 w-4" />
                <span>View History</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Result Header */}
        <div className={`rounded-lg shadow-sm p-6 mb-8 ${
          result.passed ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}>
          <div className="text-center">
            <div className="flex justify-center mb-4">
              {result.passed ? (
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <Trophy className="h-8 w-8 text-green-600" />
                </div>
              ) : (
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                  <Target className="h-8 w-8 text-red-600" />
                </div>
              )}
            </div>
            
            <h1 className={`text-3xl font-bold mb-2 ${
              result.passed ? 'text-green-900' : 'text-red-900'
            }`}>
              {result.passed ? 'Congratulations!' : 'Keep Learning!'}
            </h1>
            
            <p className={`text-lg mb-4 ${
              result.passed ? 'text-green-700' : 'text-red-700'
            }`}>
              {result.passed 
                ? 'You passed the quiz!' 
                : 'You need to score higher to pass this quiz.'
              }
            </p>

            <div className="flex justify-center items-center space-x-8">
              <div className="text-center">
                <div className={`text-4xl font-bold ${
                  result.passed ? 'text-green-600' : 'text-red-600'
                }`}>
                  {result.percentage}%
                </div>
                <div className="text-sm text-gray-600">Score</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {correctAnswers}/{totalQuestions}
                </div>
                <div className="text-sm text-gray-600">Correct</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {result.timeSpent}m
                </div>
                <div className="text-sm text-gray-600">Time Spent</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quiz Details */}
        {/* <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quiz Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Quiz Information</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div><strong>Quiz:</strong> {result.quiz.title}</div>
                <div><strong>Course:</strong> {result.course.title}</div>
                <div><strong>Chapter:</strong> {result.chapter.title}</div>
                <div><strong>Attempt:</strong> #{result.attemptNumber}</div>
                <div><strong>Completed:</strong> {new Date(result.completedAt).toLocaleString()}</div>
              </div>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Performance</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div><strong>Passing Score:</strong> {result.quiz.passingScore}%</div>
                <div><strong>Your Score:</strong> {result.percentage}%</div>
                <div><strong>Status:</strong> 
                  <span className={`ml-1 font-medium ${
                    result.passed ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {result.passed ? 'Passed' : 'Failed'}
                  </span>
                </div>
                <div><strong>Max Attempts:</strong> {result.quiz.maxAttempts}</div>
                <div><strong>Remaining Attempts:</strong> {Math.max(0, result.quiz.maxAttempts - result.attemptNumber)}</div>
              </div>
            </div>
          </div>
        </div> */}

        {/* Question Review */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Question Review</h2>
          
          <div className="space-y-6">
            {result.answers.map((answer, index) => (
              <div key={index} className={`border rounded-lg p-4 ${
                answer.isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
              }`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">Question {index + 1}</span>
                    {answer.isCorrect ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                  </div>
                  <div className="text-sm text-gray-600">
                    {answer.points} point{answer.points !== 1 ? 's' : ''}
                  </div>
                </div>
                
                <div className="mb-3">
                  <p className="text-gray-900 font-medium">{answer.question}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="font-medium text-gray-700 mb-1">Your Answer:</div>
                    <div className={`p-2 rounded ${
                      answer.isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {answer.selectedAnswer || 'No answer provided'}
                    </div>
                  </div>
                  
                  <div>
                    <div className="font-medium text-gray-700 mb-1">Correct Answer:</div>
                    <div className="p-2 rounded bg-gray-100 text-gray-800">
                      {answer.correctAnswer}
                    </div>
                  </div>
                </div>
                
                {answer.explanation && (
                  <div className="mt-3 p-3 bg-blue-50 rounded">
                    <div className="font-medium text-blue-900 mb-1">Explanation:</div>
                    <div className="text-blue-800 text-sm">{answer.explanation}</div>
                  </div>
                )}
                
                {answer.legalReasoning && (
                  <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded">
                    <div className="font-medium text-purple-900 mb-1">Legal Reasoning:</div>
                    <div className="text-purple-800 text-sm whitespace-pre-wrap">{answer.legalReasoning}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
         
          
          {result.quiz && result.attemptNumber < (result.quiz.maxAttempts || 999) && (
            <button
              onClick={handleRetakeQuiz}
              className="flex items-center justify-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Retake Quiz</span>
            </button>
          )}
          
          <button
            onClick={handleViewHistory}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            <BarChart3 className="h-4 w-4" />
            <span>View History</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizResult;
