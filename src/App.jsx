import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import MainLayout from "./Components/MainLayout";
import Home from "./Pages/Home";
import BlogPage from "./Pages/BlogPage";
import CoursesPage from "./Pages/CoursesPage";
import AboutUsPage from "./Pages/AboutUsPage";
import ProgrammesPage from "./Pages/ProgrammesPage";
import ContactUs from "./Pages/ContactUs";
import PrivacyTerms from "./Pages/PrivacyTerms";
import LoginSignup from "./Pages/LoginSignup";
import UserDashboard from "./Pages/UserDashboard";

import QuizPage from "./Pages/QuizPage";
import QuizTaking from "./Pages/QuizTaking";
import QuizResult from "./Pages/QuizResult";
import QuizHistory from "./Pages/QuizHistory";
import CourseAccess from "./Pages/CourseAccess";
import PartView from "./Pages/PartView";
import CourseDetail from "./Pages/CourseDetail";
import ChapterView from "./Pages/ChapterView";
import VideoUpload from "./Pages/VideoUpload";
import LiveSessionsPage from "./Pages/LiveSessionsPage";
import LiveSessionDetail from "./Pages/LiveSessionDetail";
import LiveSessionLectures from "./Pages/LiveSessionLectures";
import IssueReportPage from "./Pages/IssueReportPage";

// Admin Components
import AdminLayout from "./Components/AdminLayout";
import AdminProtectedRoute from "./Components/AdminProtectedRoute";
import AdminDashboard from "./Pages/Admin/AdminDashboard";
import CourseManagement from "./Pages/Admin/CourseManagement";
import ChapterManagement from "./Pages/Admin/ChapterManagement";
import VideoUploadAdmin from "./Pages/Admin/VideoUploadAdmin";
import QuizManagement from "./Pages/Admin/QuizManagement";
import StudentManagement from "./Pages/Admin/StudentManagement";
import StudentProgressTracking from "./Pages/Admin/StudentProgressTracking";
import EnrollmentManagement from "./Pages/Admin/EnrollmentManagement";
import AdminSettings from "./Pages/Admin/AdminSettings";
import CategoryManagement from "./Pages/Admin/CategoryManagement";
import PaymentManagement from "./Pages/Admin/PaymentManagement";
import PromoCodeManagement from "./Pages/Admin/PromoCodeManagement";
import LiveSessionManagement from "./Pages/Admin/LiveSessionManagement";
import CreateLiveSession from "./Pages/Admin/CreateLiveSession";
import AdminLiveSessionDetail from "./Pages/Admin/LiveSessionDetail";
import CreateLecture from "./Pages/Admin/CreateLecture";
import LectureDetail from "./Pages/Admin/LectureDetail";
import PDFManagement from "./Pages/Admin/PDFManagement";
import PDFUploadAdmin from "./Pages/Admin/PDFUploadAdmin";
import ChapterContentManagement from "./Pages/Admin/ChapterContentManagement";
import CourseContentManagement from "./Pages/Admin/CourseContentManagement";
import PartManagement from "./Pages/Admin/PartManagement";
import TopicManagement from "./Pages/Admin/TopicManagement";
import AccessControlManagement from "./Pages/Admin/AccessControlManagement";
import IssueManagement from "./Pages/Admin/IssueManagement";






// ─── Cache-bust on new deployment ───────────────────────────────────────────
// Change this string whenever you deploy a new build that requires users to
// log in fresh (e.g. use the current date/time or a build number).
const APP_VERSION = '2026-12-14-backend-iota-pink';

(async () => {
  const stored = localStorage.getItem('app_version');
  if (stored !== APP_VERSION) {
    // Clear all storage
    localStorage.clear();
    sessionStorage.clear();
    // Clear Service Worker caches if any
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
    // Save new version
    localStorage.setItem('app_version', APP_VERSION);
    // Redirect to login (only if not already there)
    if (!window.location.pathname.includes('/login')) {
      window.location.href = '/login';
    }
  }
})();
// ─────────────────────────────────────────────────────────────────────────────

function App() {
  return (
    <BrowserRouter>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      <Routes>
        {/* Main Site Routes with Navbar and Footer */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="blogs" element={<BlogPage />} />
          <Route path="CoursesPage" element={<CoursesPage />} />
          <Route path="AboutUsPage" element={<AboutUsPage />} />
          <Route path="programmes" element={<ProgrammesPage />} />
          <Route path="contact" element={<ContactUs />} />
          <Route path="privacy-terms" element={<PrivacyTerms />} />
          <Route path="login" element={<LoginSignup />} />
          <Route path="dashboard" element={<UserDashboard />} />


          <Route path="course-detail/:courseId" element={<CourseDetail />} />


          <Route path="course-access/:courseId" element={<CourseAccess />} />
          <Route path="course-access/:courseId/part/:partId" element={<PartView />} />
          <Route path="chapter/:chapterId" element={<ChapterView />} />
          <Route path="quiz/:quizId" element={<QuizTaking />} />
          <Route path="quiz-result/:resultId" element={<QuizResult />} />
          <Route path="quiz-history/:courseId" element={<QuizHistory />} />
          <Route path="QuizPage" element={<QuizPage />} />
          <Route path="VideoUpload" element={<VideoUpload />} />
          <Route path="live-sessions" element={<LiveSessionsPage />} />
          <Route path="live-session/:id" element={<LiveSessionDetail />} />
          <Route path="live-session/:id/lectures" element={<LiveSessionLectures />} />
          <Route path="report-issue" element={<IssueReportPage />} />
        </Route>

        {/* Admin Routes without main site navigation */}
        <Route
          path="/admin/*"
          element={
            <AdminProtectedRoute>
              <AdminLayout />
            </AdminProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="courses" element={<CourseManagement />} />
          <Route path="courses/:courseId/content" element={<CourseContentManagement />} />
          <Route path="parts" element={<PartManagement />} />
          <Route path="topics" element={<TopicManagement />} />
          <Route path="pdfs" element={<PDFManagement />} />
          <Route path="pdf-upload" element={<PDFUploadAdmin />} />
          <Route path="chapters/:chapterId/content" element={<ChapterContentManagement />} />
          <Route path="categories" element={<CategoryManagement />} />
          <Route path="chapters" element={<ChapterManagement />} />
          <Route path="videos" element={<VideoUploadAdmin />} />
          <Route path="quizzes/create" element={<QuizManagement />} />
          <Route path="quizzes" element={<QuizManagement />} />
          <Route path="students" element={<StudentManagement />} />
          <Route path="student-progress/:studentId?" element={<StudentProgressTracking />} />
          <Route path="access-control" element={<AccessControlManagement />} />
          <Route path="enrollments" element={<EnrollmentManagement />} />
          <Route path="payments" element={<PaymentManagement />} />
          <Route path="promo-codes" element={<PromoCodeManagement />} />
          <Route path="live-sessions" element={<LiveSessionManagement />} />
          <Route path="live-sessions/create" element={<CreateLiveSession />} />
          <Route path="live-sessions/edit/:id" element={<CreateLiveSession />} />
          <Route path="live-sessions/:id" element={<AdminLiveSessionDetail />} />
          <Route path="live-sessions/:id/lectures/:lectureId" element={<LectureDetail />} />
          <Route path="live-sessions/:id/lectures/create" element={<CreateLecture />} />
          <Route path="live-sessions/:id/lectures/:lectureId/edit" element={<CreateLecture />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="issues" element={<IssueManagement />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
