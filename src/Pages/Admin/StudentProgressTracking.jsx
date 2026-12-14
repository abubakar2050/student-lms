import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Search, 
  Users, 
  BookOpen, 
  FileQuestion, 
  Download, 
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  Award,
  TrendingUp,
  Calendar,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { toast } from 'react-toastify';
import adminService from '../../services/adminService';
import apiService from '../../services/api';
import jsPDF from 'jspdf';

const StudentProgressTracking = () => {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentProgress, setStudentProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(false);
  const [error, setError] = useState(null);
  const [expandedResults, setExpandedResults] = useState(new Set());

  useEffect(() => {
    loadStudents();
    if (studentId) {
      loadStudentProgress(studentId);
    }
  }, [studentId]);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const response = await adminService.getStudents({ limit: 100 });
      if (response.success) {
        setStudents(response.data.students);
        if (studentId) {
          const student = response.data.students.find(s => s._id === studentId);
          if (student) setSelectedStudent(student);
        }
      } else {
        setError('Failed to load students');
      }
    } catch (error) {
      console.error('Error loading students:', error);
      setError('Error loading students');
    } finally {
      setLoading(false);
    }
  };

  const loadStudentProgress = async (id) => {
    try {
      setLoadingProgress(true);
      const response = await apiService.get(`/students/${id}/progress`);
      if (response.success) {
        setStudentProgress(response.data);
        // Find and set selected student
        const student = students.find(s => s._id === id);
        if (student) {
          setSelectedStudent(student);
        } else {
          // If student not in list, load it
          const studentResponse = await adminService.getStudents({ limit: 1000 });
          if (studentResponse.success) {
            const foundStudent = studentResponse.data.students.find(s => s._id === id);
            if (foundStudent) {
              setSelectedStudent(foundStudent);
              setStudents(studentResponse.data.students);
            }
          }
        }
      } else {
        toast.error('Failed to load student progress');
      }
    } catch (error) {
      console.error('Error loading student progress:', error);
      toast.error('Error loading student progress');
    } finally {
      setLoadingProgress(false);
    }
  };

  const handleStudentSelect = (student) => {
    setSelectedStudent(student);
    navigate(`/admin/student-progress/${student._id}`);
    loadStudentProgress(student._id);
  };

  const generateQuizResultPDF = (result, courseTitle) => {
    if (!result || !studentProgress) return;

    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    let yPosition = 0;
    const margin = 15;
    const lineHeight = 7;

    // Helper function to add colored header
    const addColoredHeader = (title, color = [59, 130, 246]) => {
      if (yPosition > pageHeight - 50) {
        pdf.addPage();
        yPosition = 0;
      }
      pdf.setFillColor(color[0], color[1], color[2]);
      pdf.rect(0, yPosition, pageWidth, 25, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(16);
      pdf.setFont(undefined, 'bold');
      pdf.text(title, margin, yPosition + 17);
      pdf.setTextColor(0, 0, 0);
      yPosition += 30;
    };

    // Helper function to add section box
    const addSectionBox = (title, color = [59, 130, 246]) => {
      if (yPosition > pageHeight - 40) {
        pdf.addPage();
        yPosition = 5;
      }
      const boxY = yPosition;
      pdf.setFillColor(color[0], color[1], color[2]);
      pdf.setDrawColor(color[0], color[1], color[2]);
      pdf.setLineWidth(0.5);
      pdf.rect(margin, boxY, pageWidth - margin * 2, 8, 'FD');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.text(title, margin + 3, boxY + 6);
      pdf.setTextColor(0, 0, 0);
      yPosition += 12;
    };

    // Helper function to add info row
    const addInfoRow = (label, value, indent = 0) => {
      if (yPosition > pageHeight - 15) {
        pdf.addPage();
        yPosition = 5;
      }
      pdf.setFontSize(10);
      pdf.setFont(undefined, 'normal');
      pdf.text(`${label}:`, margin + indent, yPosition);
      pdf.setFont(undefined, 'bold');
      pdf.text(value, margin + indent + 50, yPosition);
      yPosition += lineHeight;
    };

    // Header
    addColoredHeader('QUIZ RESULT REPORT', [59, 130, 246]);
    yPosition += 5;

    // Student Information
    addSectionBox('STUDENT INFORMATION', [59, 130, 246]);
    addInfoRow('Name', studentProgress.student.name);
    addInfoRow('Email', studentProgress.student.email);
    yPosition += 5;

    // Quiz Information
    addSectionBox('QUIZ INFORMATION', result.passed ? [16, 185, 129] : [239, 68, 68]);
    addInfoRow('Quiz Title', result.quiz?.title || 'Unknown Quiz');
    addInfoRow('Course', courseTitle || 'Unknown Course');
    addInfoRow('Chapter', result.chapter?.title || 'Unknown Chapter');
    addInfoRow('Attempt Number', `#${result.attemptNumber}`);
    addInfoRow('Date Completed', new Date(result.completedAt).toLocaleDateString());
    addInfoRow('Time Spent', `${result.timeSpent} minutes`);
    yPosition += 5;

    // Quiz Results
    addSectionBox('QUIZ RESULTS', [139, 92, 246]);
    addInfoRow('Score', `${result.percentage}%`);
    addInfoRow('Points', `${result.score} / ${result.totalPoints}`);
    addInfoRow('Status', result.passed ? 'Passed' : 'Failed');
    if (result.quiz?.passingScore) {
      addInfoRow('Passing Score', `${result.quiz.passingScore}%`);
    }
    yPosition += 8;

    // Question Review
    if (result.answers && result.answers.length > 0) {
      addSectionBox('QUESTION REVIEW', [139, 92, 246]);
      yPosition += 3;

      result.answers.forEach((answer, ansIndex) => {
        if (yPosition > pageHeight - 50) {
          pdf.addPage();
          yPosition = 5;
        }

        // Question box with color
        if (answer.isCorrect) {
          pdf.setFillColor(220, 252, 231); // Light green
          pdf.setDrawColor(16, 185, 129); // Green border
        } else {
          pdf.setFillColor(254, 226, 226); // Light red
          pdf.setDrawColor(239, 68, 68); // Red border
        }
        pdf.setLineWidth(0.2);
        pdf.rect(margin, yPosition, pageWidth - margin * 2, 5, 'FD');
        
        pdf.setFontSize(8);
        pdf.setFont(undefined, 'bold');
        if (answer.isCorrect) {
          pdf.setTextColor(16, 185, 129); // Green
        } else {
          pdf.setTextColor(239, 68, 68); // Red
        }
        pdf.text(`Q${ansIndex + 1}:`, margin + 2, yPosition + 3.5);
        pdf.setTextColor(0, 0, 0);
        
        const questionText = pdf.splitTextToSize(answer.question, pageWidth - margin * 2 - 20);
        pdf.setFont(undefined, 'normal');
        pdf.text(questionText, margin + 12, yPosition + 3.5);
        yPosition += Math.max(questionText.length * (lineHeight - 1), 6);
        
        pdf.setFontSize(7);
        pdf.text(`Student Answer: ${answer.selectedAnswer || 'No answer'}`, margin + 2, yPosition);
        yPosition += lineHeight - 1;
        pdf.text(`Correct Answer: ${answer.correctAnswer}`, margin + 2, yPosition);
        yPosition += lineHeight - 1;
        pdf.setFont(undefined, 'bold');
        if (answer.isCorrect) {
          pdf.setTextColor(16, 185, 129); // Green
        } else {
          pdf.setTextColor(239, 68, 68); // Red
        }
        pdf.text(`Status: ${answer.isCorrect ? '✓ Correct' : '✗ Incorrect'} | Points: ${answer.points}`, margin + 2, yPosition);
        pdf.setTextColor(0, 0, 0);
        yPosition += lineHeight;

        if (answer.explanation) {
          pdf.setFontSize(7);
          pdf.setFont(undefined, 'italic');
          pdf.setTextColor(59, 130, 246);
          const explanationLines = pdf.splitTextToSize(`Explanation: ${answer.explanation}`, pageWidth - margin * 2 - 14);
          pdf.text(explanationLines, margin + 2, yPosition);
          pdf.setTextColor(0, 0, 0);
          yPosition += explanationLines.length * (lineHeight - 1);
        }

        if (answer.legalReasoning) {
          pdf.setFontSize(7);
          pdf.setFont(undefined, 'italic');
          pdf.setTextColor(139, 92, 246);
          const legalLines = pdf.splitTextToSize(`Legal Reasoning: ${answer.legalReasoning}`, pageWidth - margin * 2 - 14);
          pdf.text(legalLines, margin + 2, yPosition);
          pdf.setTextColor(0, 0, 0);
          yPosition += legalLines.length * (lineHeight - 1);
        }

        yPosition += 3;
      });
    }

    // Footer
    const totalPages = pdf.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8);
      pdf.setTextColor(128, 128, 128);
      pdf.text(
        `Page ${i} of ${totalPages} | Generated on ${new Date().toLocaleDateString()}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );
      pdf.setTextColor(0, 0, 0);
    }

    // Save PDF
    const quizTitle = (result.quiz?.title || 'Quiz').replace(/\s+/g, '_');
    const fileName = `Quiz_Result_${quizTitle}_Attempt_${result.attemptNumber}_${new Date().toISOString().split('T')[0]}.pdf`;
    pdf.save(fileName);
    toast.success('Quiz result PDF generated successfully!');
  };

  const generatePDF = () => {
    if (!studentProgress) return;

    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    let yPosition = 0;
    const margin = 15;
    const lineHeight = 7;
    const sectionSpacing = 8;

    // Helper function to add colored header
    const addColoredHeader = (title, color = [59, 130, 246]) => {
      if (yPosition > pageHeight - 50) {
        pdf.addPage();
        yPosition = 0;
      }
      pdf.setFillColor(color[0], color[1], color[2]);
      pdf.rect(0, yPosition, pageWidth, 25, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(16);
      pdf.setFont(undefined, 'bold');
      pdf.text(title, margin, yPosition + 17);
      pdf.setTextColor(0, 0, 0);
      yPosition += 30;
    };

    // Helper function to add section box
    const addSectionBox = (title, color = [59, 130, 246]) => {
      if (yPosition > pageHeight - 40) {
        pdf.addPage();
        yPosition = 5;
      }
      const boxY = yPosition;
      pdf.setFillColor(color[0], color[1], color[2]);
      pdf.setDrawColor(color[0], color[1], color[2]);
      pdf.setLineWidth(0.5);
      pdf.rect(margin, boxY, pageWidth - margin * 2, 8, 'FD');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.text(title, margin + 3, boxY + 6);
      pdf.setTextColor(0, 0, 0);
      yPosition += 12;
    };

    // Helper function to add info row
    const addInfoRow = (label, value, indent = 0) => {
      if (yPosition > pageHeight - 15) {
        pdf.addPage();
        yPosition = 5;
      }
      pdf.setFontSize(10);
      pdf.setFont(undefined, 'normal');
      pdf.text(`${label}:`, margin + indent, yPosition);
      pdf.setFont(undefined, 'bold');
      pdf.text(value, margin + indent + 50, yPosition);
      yPosition += lineHeight;
    };

    // Page 1: Header
    addColoredHeader('STUDENT PROGRESS REPORT', [59, 130, 246]); // Blue header
    yPosition += 5;

    // Section 1: Student Information
    addSectionBox('STUDENT INFORMATION', [59, 130, 246]);
    addInfoRow('Name', studentProgress.student.name);
    addInfoRow('Email', studentProgress.student.email);
    addInfoRow('Enrolled Date', new Date(studentProgress.student.enrolledAt).toLocaleDateString());
    addInfoRow('Status', studentProgress.student.isActive ? 'Active' : 'Inactive');
    yPosition += sectionSpacing;

    // Section 2: Overall Statistics
    addSectionBox('OVERALL STATISTICS', [16, 185, 129]); // Green
    addInfoRow('Total Courses Enrolled', studentProgress.overallStats.totalCourses.toString());
    addInfoRow('Total Quiz Attempts', studentProgress.overallStats.totalQuizAttempts.toString());
    addInfoRow('Passed Attempts', studentProgress.overallStats.totalPassedAttempts.toString());
    addInfoRow('Overall Average Score', `${studentProgress.overallStats.overallAverageScore}%`);
    addInfoRow('Total Time Spent', `${studentProgress.overallStats.totalTimeSpent} minutes`);
    yPosition += sectionSpacing;

    // Section 3: Course Progress Details
    addSectionBox('COURSE PROGRESS DETAILS', [139, 92, 246]); // Purple
    yPosition += 3;

    studentProgress.courses.forEach((course, index) => {
      // Check if we need a new page
      if (yPosition > pageHeight - 60) {
        pdf.addPage();
        yPosition = 5;
      }

      // Course title with background
      pdf.setFillColor(240, 240, 240);
      pdf.rect(margin, yPosition, pageWidth - margin * 2, 8, 'F');
      pdf.setFontSize(11);
      pdf.setFont(undefined, 'bold');
      pdf.setTextColor(59, 130, 246);
      pdf.text(`${index + 1}. ${course.course.title}`, margin + 3, yPosition + 6);
      pdf.setTextColor(0, 0, 0);
      yPosition += 10;

      // Course details
      pdf.setFontSize(9);
      pdf.setFont(undefined, 'normal');
      const courseInfoY = yPosition;
      pdf.text(`Enrolled: ${new Date(course.enrolledAt).toLocaleDateString()}`, margin + 3, yPosition);
      yPosition += lineHeight;
      pdf.text(`Course Progress: ${course.progress}%`, margin + 3, yPosition);
      yPosition += lineHeight;
      pdf.text(`Total Quizzes: ${course.totalQuizzes}`, margin + 3, yPosition);
      yPosition += lineHeight;
      pdf.text(`Attempted: ${course.attemptedQuizzes}`, margin + 3, yPosition);
      yPosition += lineHeight;
      pdf.text(`Passed: ${course.passedQuizzes}`, margin + 3, yPosition);
      yPosition += lineHeight;
      pdf.text(`Average Score: ${course.averageScore}%`, margin + 3, yPosition);
      yPosition += 5;

      // Quiz Results for this course
      if (course.quizResults.length > 0) {
        if (yPosition > pageHeight - 30) {
          pdf.addPage();
          yPosition = 5;
        }
        
        pdf.setFontSize(10);
        pdf.setFont(undefined, 'bold');
        pdf.setTextColor(139, 92, 246);
        pdf.text('Quiz Attempts:', margin + 5, yPosition);
        pdf.setTextColor(0, 0, 0);
        yPosition += 8;

        course.quizResults.forEach((result, resultIndex) => {
          if (yPosition > pageHeight - 50) {
            pdf.addPage();
            yPosition = 5;
          }

          // Quiz result box
          if (result.passed) {
            pdf.setFillColor(16, 185, 129); // Green
            pdf.setDrawColor(16, 185, 129);
          } else {
            pdf.setFillColor(239, 68, 68); // Red
            pdf.setDrawColor(239, 68, 68);
          }
          pdf.setLineWidth(0.3);
          pdf.rect(margin + 5, yPosition, pageWidth - margin * 2 - 10, 6, 'FD');
          
          pdf.setFontSize(9);
          pdf.setFont(undefined, 'bold');
          pdf.setTextColor(255, 255, 255);
          const quizTitle = result.quiz?.title || 'Unknown Quiz';
          pdf.text(`${resultIndex + 1}. ${quizTitle}`, margin + 8, yPosition + 4.5);
          pdf.setTextColor(0, 0, 0);
          yPosition += 8;

          pdf.setFontSize(8);
          pdf.setFont(undefined, 'normal');
          const chapterTitle = result.chapter?.title || 'Unknown Chapter';
          const status = result.passed ? 'Passed' : 'Failed';
          const date = new Date(result.completedAt).toLocaleDateString();
          
          pdf.text(`Chapter: ${chapterTitle}`, margin + 8, yPosition);
          yPosition += lineHeight - 1;
          pdf.text(`Score: ${result.percentage}% (${result.score}/${result.totalPoints} pts) | Status: ${status} | Attempt #${result.attemptNumber}`, margin + 8, yPosition);
          yPosition += lineHeight - 1;
          pdf.text(`Date: ${date} | Time: ${result.timeSpent} min`, margin + 8, yPosition);
          yPosition += lineHeight + 2;

          // Add question details if available
          if (result.answers && result.answers.length > 0) {
            if (yPosition > pageHeight - 40) {
              pdf.addPage();
              yPosition = 5;
            }
            
            pdf.setFontSize(8);
            pdf.setFont(undefined, 'bold');
            pdf.setTextColor(139, 92, 246);
            pdf.text('Questions:', margin + 8, yPosition);
            pdf.setTextColor(0, 0, 0);
            yPosition += 6;

            result.answers.forEach((answer, ansIndex) => {
              if (yPosition > pageHeight - 50) {
                pdf.addPage();
                yPosition = 5;
              }

              // Question box with color
              if (answer.isCorrect) {
                pdf.setFillColor(220, 252, 231); // Light green
                pdf.setDrawColor(16, 185, 129); // Green border
              } else {
                pdf.setFillColor(254, 226, 226); // Light red
                pdf.setDrawColor(239, 68, 68); // Red border
              }
              pdf.setLineWidth(0.2);
              pdf.rect(margin + 10, yPosition, pageWidth - margin * 2 - 20, 5, 'FD');
              
              pdf.setFontSize(8);
              pdf.setFont(undefined, 'bold');
              if (answer.isCorrect) {
                pdf.setTextColor(16, 185, 129); // Green
              } else {
                pdf.setTextColor(239, 68, 68); // Red
              }
              pdf.text(`Q${ansIndex + 1}:`, margin + 12, yPosition + 3.5);
              pdf.setTextColor(0, 0, 0);
              
              const questionText = pdf.splitTextToSize(answer.question, pageWidth - margin * 2 - 30);
              pdf.setFont(undefined, 'normal');
              pdf.text(questionText, margin + 22, yPosition + 3.5);
              yPosition += Math.max(questionText.length * (lineHeight - 1), 6);
              
              pdf.setFontSize(7);
              pdf.text(`Student Answer: ${answer.selectedAnswer || 'No answer'}`, margin + 12, yPosition);
              yPosition += lineHeight - 1;
              pdf.text(`Correct Answer: ${answer.correctAnswer}`, margin + 12, yPosition);
              yPosition += lineHeight - 1;
              pdf.setFont(undefined, 'bold');
              if (answer.isCorrect) {
                pdf.setTextColor(16, 185, 129); // Green
              } else {
                pdf.setTextColor(239, 68, 68); // Red
              }
              pdf.text(`Status: ${answer.isCorrect ? '✓ Correct' : '✗ Incorrect'} | Points: ${answer.points}`, margin + 12, yPosition);
              pdf.setTextColor(0, 0, 0);
              yPosition += lineHeight;

              if (answer.explanation) {
                pdf.setFontSize(7);
                pdf.setFont(undefined, 'italic');
                pdf.setTextColor(59, 130, 246);
                const explanationLines = pdf.splitTextToSize(`Explanation: ${answer.explanation}`, pageWidth - margin * 2 - 24);
                pdf.text(explanationLines, margin + 12, yPosition);
                pdf.setTextColor(0, 0, 0);
                yPosition += explanationLines.length * (lineHeight - 1);
              }

              if (answer.legalReasoning) {
                pdf.setFontSize(7);
                pdf.setFont(undefined, 'italic');
                pdf.setTextColor(139, 92, 246);
                const legalLines = pdf.splitTextToSize(`Legal Reasoning: ${answer.legalReasoning}`, pageWidth - margin * 2 - 24);
                pdf.text(legalLines, margin + 12, yPosition);
                pdf.setTextColor(0, 0, 0);
                yPosition += legalLines.length * (lineHeight - 1);
              }

              yPosition += 3;
            });
          }

          yPosition += 3;
        });
        yPosition += 5;
      }
      yPosition += 5;
    });

    // Add footer to all pages
    const totalPages = pdf.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8);
      pdf.setTextColor(128, 128, 128);
      pdf.text(
        `Page ${i} of ${totalPages} | Generated on ${new Date().toLocaleDateString()}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );
      pdf.setTextColor(0, 0, 0);
    }

    // Save PDF
    const fileName = `Student_Progress_${studentProgress.student.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
    pdf.save(fileName);
    toast.success('PDF report generated successfully!');
  };

  const toggleResultExpansion = (resultId) => {
    const newExpanded = new Set(expandedResults);
    if (newExpanded.has(resultId)) {
      newExpanded.delete(resultId);
    } else {
      newExpanded.add(resultId);
    }
    setExpandedResults(newExpanded);
  };

  const filteredStudents = students.filter(student =>
    student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg text-gray-600">Loading students...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/admin/students')}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Student Progress Tracking</h1>
            <p className="text-gray-600">View and download student progress reports</p>
          </div>
        </div>
        {studentProgress && (
          <button
            onClick={generatePDF}
            className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
            title="Download complete progress report"
          >
            <Download className="h-4 w-4" />
            <span>Download Full Report</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Students List */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Students</h2>
            
            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Students List */}
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {filteredStudents.map((student) => (
                <button
                  key={student._id}
                  onClick={() => handleStudentSelect(student)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    selectedStudent?._id === student._id
                      ? 'bg-blue-100 border-2 border-blue-500'
                      : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-medium text-gray-700">
                        {student.name ? student.name.split(' ').map(n => n[0]).join('') : 'U'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {student.name || 'Unknown'}
                      </div>
                      <div className="text-xs text-gray-500 truncate">{student.email}</div>
                      <div className="text-xs text-gray-400 mt-1">
                        {student.enrolledCourses?.length || 0} courses
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Progress Details */}
        <div className="lg:col-span-2">
          {loadingProgress ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <div className="text-lg text-gray-600">Loading progress...</div>
            </div>
          ) : studentProgress ? (
            <div className="space-y-6">
              {/* Student Info Card */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">Student Information</h2>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    studentProgress.student.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {studentProgress.student.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500">Name</div>
                    <div className="text-lg font-medium text-gray-900">{studentProgress.student.name}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Email</div>
                    <div className="text-lg font-medium text-gray-900">{studentProgress.student.email}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Enrolled Date</div>
                    <div className="text-lg font-medium text-gray-900">
                      {new Date(studentProgress.student.enrolledAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Overall Stats */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Overall Statistics</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <BookOpen className="h-5 w-5 text-blue-600" />
                      <div className="text-sm text-gray-600">Courses</div>
                    </div>
                    <div className="text-2xl font-bold text-blue-600">
                      {studentProgress.overallStats.totalCourses}
                    </div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <FileQuestion className="h-5 w-5 text-green-600" />
                      <div className="text-sm text-gray-600">Quiz Attempts</div>
                    </div>
                    <div className="text-2xl font-bold text-green-600">
                      {studentProgress.overallStats.totalQuizAttempts}
                    </div>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle className="h-5 w-5 text-purple-600" />
                      <div className="text-sm text-gray-600">Passed</div>
                    </div>
                    <div className="text-2xl font-bold text-purple-600">
                      {studentProgress.overallStats.totalPassedAttempts}
                    </div>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <TrendingUp className="h-5 w-5 text-orange-600" />
                      <div className="text-sm text-gray-600">Avg Score</div>
                    </div>
                    <div className="text-2xl font-bold text-orange-600">
                      {studentProgress.overallStats.overallAverageScore}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Course Progress */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Course Progress</h2>
                <div className="space-y-4">
                  {studentProgress.courses.map((course, index) => (
                    <div key={course.course._id || index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">{course.course.title}</h3>
                          <div className="text-sm text-gray-500 mt-1">
                            Enrolled: {new Date(course.enrolledAt).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500">Progress</div>
                          <div className="text-lg font-bold text-blue-600">{course.progress}%</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <div className="text-xs text-gray-500">Total Quizzes</div>
                          <div className="text-sm font-medium">{course.totalQuizzes}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500">Attempted</div>
                          <div className="text-sm font-medium">{course.attemptedQuizzes}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500">Passed</div>
                          <div className="text-sm font-medium text-green-600">{course.passedQuizzes}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500">Avg Score</div>
                          <div className="text-sm font-medium">{course.averageScore}%</div>
                        </div>
                      </div>

                      {/* Quiz Results */}
                      {course.quizResults.length > 0 && (
                        <div className="mt-4 border-t border-gray-200 pt-4">
                          <h4 className="text-sm font-semibold text-gray-700 mb-2">Quiz Attempts</h4>
                          <div className="space-y-3">
                            {course.quizResults.map((result, resultIndex) => {
                              const isExpanded = expandedResults.has(result._id || resultIndex);
                              return (
                                <div
                                  key={result._id || resultIndex}
                                  className={`rounded-lg border ${
                                    result.passed ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                                  }`}
                                >
                                  <div 
                                    className="p-3 cursor-pointer"
                                    onClick={() => toggleResultExpansion(result._id || resultIndex)}
                                  >
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center space-x-2 flex-1">
                                        <button className="p-1 hover:bg-white/50 rounded">
                                          {isExpanded ? (
                                            <ChevronDown className="h-4 w-4 text-gray-600" />
                                          ) : (
                                            <ChevronRight className="h-4 w-4 text-gray-600" />
                                          )}
                                        </button>
                                        <div className="flex-1">
                                          <div className="text-sm font-medium text-gray-900">
                                            {result.quiz?.title || 'Unknown Quiz'}
                                          </div>
                                          <div className="text-xs text-gray-600 mt-1">
                                            {result.chapter?.title || 'Unknown Chapter'}
                                          </div>
                                          <div className="text-xs text-gray-500 mt-1">
                                            Score: {result.score}/{result.totalPoints} points • Time: {result.timeSpent} min
                                          </div>
                                        </div>
                                      </div>
                                      <div className="text-right">
                                        <div className="flex items-center space-x-2">
                                          {result.passed ? (
                                            <CheckCircle className="h-4 w-4 text-green-600" />
                                          ) : (
                                            <XCircle className="h-4 w-4 text-red-600" />
                                          )}
                                          <span className={`text-sm font-medium ${
                                            result.passed ? 'text-green-600' : 'text-red-600'
                                          }`}>
                                            {result.percentage}%
                                          </span>
                                        </div>
                                        <div className="text-xs text-gray-500 mt-1">
                                          Attempt #{result.attemptNumber}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                          {new Date(result.completedAt).toLocaleDateString()}
                                        </div>
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            generateQuizResultPDF(result, course.course.title);
                                          }}
                                          className="mt-2 flex items-center space-x-1 px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                                          title="Download PDF"
                                        >
                                          <Download className="h-3 w-3" />
                                          <span>PDF</span>
                                        </button>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Expanded Quiz Details */}
                                  {isExpanded && result.answers && result.answers.length > 0 && (
                                    <div className="border-t border-gray-300 bg-white p-4">
                                      <div className="mb-4">
                                        <h5 className="text-sm font-semibold text-gray-900 mb-2">Quiz Details</h5>
                                        <div className="grid grid-cols-2 gap-4 text-xs">
                                          <div>
                                            <span className="text-gray-500">Passing Score:</span>
                                            <span className="ml-2 font-medium">{result.quiz?.passingScore || 'N/A'}%</span>
                                          </div>
                                          <div>
                                            <span className="text-gray-500">Max Attempts:</span>
                                            <span className="ml-2 font-medium">{result.quiz?.maxAttempts || 'N/A'}</span>
                                          </div>
                                        </div>
                                      </div>

                                      <h5 className="text-sm font-semibold text-gray-900 mb-3">Question Review</h5>
                                      <div className="space-y-4">
                                        {result.answers.map((answer, answerIndex) => (
                                          <div
                                            key={answerIndex}
                                            className={`border rounded-lg p-4 ${
                                              answer.isCorrect 
                                                ? 'border-green-200 bg-green-50' 
                                                : 'border-red-200 bg-red-50'
                                            }`}
                                          >
                                            <div className="flex items-start justify-between mb-3">
                                              <div className="flex items-center space-x-2">
                                                <span className="font-medium text-gray-900">Question {answerIndex + 1}</span>
                                                {answer.isCorrect ? (
                                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                                ) : (
                                                  <XCircle className="h-4 w-4 text-red-600" />
                                                )}
                                              </div>
                                              <div className="text-xs text-gray-600">
                                                {answer.points} point{answer.points !== 1 ? 's' : ''}
                                              </div>
                                            </div>

                                            <div className="mb-3">
                                              <p className="text-sm font-medium text-gray-900">{answer.question}</p>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                              <div>
                                                <div className="text-xs font-medium text-gray-700 mb-1">Student's Answer:</div>
                                                <div className={`p-2 rounded text-xs ${
                                                  answer.isCorrect 
                                                    ? 'bg-green-100 text-green-800' 
                                                    : 'bg-red-100 text-red-800'
                                                }`}>
                                                  {answer.selectedAnswer || 'No answer provided'}
                                                </div>
                                              </div>
                                              <div>
                                                <div className="text-xs font-medium text-gray-700 mb-1">Correct Answer:</div>
                                                <div className="p-2 rounded bg-gray-100 text-gray-800 text-xs">
                                                  {answer.correctAnswer}
                                                </div>
                                              </div>
                                            </div>

                                            {answer.explanation && (
                                              <div className="mt-3 p-3 bg-blue-50 rounded">
                                                <div className="text-xs font-medium text-blue-900 mb-1">Explanation:</div>
                                                <div className="text-xs text-blue-800">{answer.explanation}</div>
                                              </div>
                                            )}

                                            {answer.legalReasoning && (
                                              <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded">
                                                <div className="text-xs font-medium text-purple-900 mb-1">Legal Reasoning:</div>
                                                <div className="text-xs text-purple-800 whitespace-pre-wrap">{answer.legalReasoning}</div>
                                              </div>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-lg text-gray-600">Select a student to view their progress</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentProgressTracking;

