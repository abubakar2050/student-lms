import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Clock, 
  Users, 
  Star, 
  Play, 
  BookOpen, 
  Award,
  User,
  LogOut,
  Search,
  Filter
} from 'lucide-react';
import quizService from '../services/quizService';
import authService from '../services/auth';

export default function QuizPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadQuizzes();
    checkAuth();
  }, []);

  const checkAuth = () => {
    const userData = JSON.parse(localStorage.getItem('userData'));
    const token = localStorage.getItem('userToken');
    
    if (userData && token) {
      setUser(userData);
      setIsAuthenticated(true);
    }
  };

  const loadQuizzes = async () => {
    try {
      setLoading(true);
      const response = await quizService.getQuizzes();
      if (response.success) {
        // Filter only published quizzes
        const publishedQuizzes = response.data.filter(quiz => quiz.isPublished);
        setQuizzes(publishedQuizzes);
      }
    } catch (error) {
      console.error('Error loading quizzes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTakeQuiz = (quizId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate(`/quiz/${quizId}`);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
    navigate('/');
    window.location.reload();
  };

  const filteredQuizzes = quizzes.filter(quiz => 
    quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    quiz.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    quiz.course?.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
     

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Test Your Knowledge</h1>
              <p className="text-gray-600">Take quizzes to assess your learning progress</p>
            </div>
            <button className="flex items-center space-x-2 text-[#D5AF72] hover:text-[#0C2340] font-medium">
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Quizzes Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full text-center py-8">
              <div className="text-lg text-gray-600">Loading quizzes...</div>
            </div>
          ) : filteredQuizzes.length > 0 ? (
            filteredQuizzes.map((quiz) => (
              <div key={quiz._id} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                        {quiz.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {quiz.description}
                      </p>
                      {quiz.course && (
                        <div className="flex items-center space-x-2 mb-3">
                          <BookOpen className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-600">{quiz.course.title}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{quiz.timeLimit} min</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Award className="h-4 w-4" />
                        <span>{quiz.questions.length} questions</span>
                      </div>
                    </div>
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                      {quiz.passingScore}% to pass
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      Max attempts: {quiz.maxAttempts || 'Unlimited'}
                    </div>
                    <button
                      onClick={() => handleTakeQuiz(quiz._id)}
                      className="bg-[#D5AF72] text-[#0C2340] px-4 py-2 rounded-lg font-semibold hover:bg-[#0C2340] hover:text-[#F8F8F4] transition-colors flex items-center space-x-2"
                    >
                      <Play className="h-4 w-4" />
                      <span>Take Quiz</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-8">
              <div className="text-lg text-gray-600">No quizzes available</div>
              <p className="text-sm text-gray-500 mt-2">Check back later for new quizzes</p>
            </div>
          )}
        </div>

        {/* Call to Action */}
       
      </div>
    </div>
  );
}