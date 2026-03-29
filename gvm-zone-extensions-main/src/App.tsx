import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Auth
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

// Layouts
import PublicLayout from "./components/PublicLayout";
import StudentDashboardLayout from "./components/StudentDashboardLayout";
import FacultyDashboardLayout from "./components/FacultyDashboardLayout";
import AdminDashboardLayout from "./components/AdminDashboardLayout";

// Public pages
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Redirect from "./pages/Redirect";
import NotFound from "./pages/NotFound";
import AboutContact from "./pages/AboutContact";

// Shared content pages (used in public + student)
import Notes from "./pages/dashboard/Notes";
import Quiz from "./pages/dashboard/Quiz";
import InterviewPrep from "./pages/dashboard/InterviewPrep";
import VideoReferences from "./pages/dashboard/VideoReferences";
import QuestionPapers from "./pages/dashboard/QuestionPapers";
import Events from "./pages/dashboard/Events";
import ExamTimetable from "./pages/dashboard/ExamTimetable";

// Student dashboard pages
import DashboardHome from "./pages/dashboard/DashboardHome";
import CollegeFest from "./pages/dashboard/CollegeFest";
import Analytics from "./pages/dashboard/Analytics";
import Gamification from "./pages/dashboard/Gamification";
import AcademicCalendar from "./pages/dashboard/AcademicCalendar";
import StudyPlanner from "./pages/dashboard/StudyPlanner";
import Profile from "./pages/dashboard/Profile";
import ProjectIdeas from "./pages/dashboard/ProjectIdeas";
import MyProgress from "./pages/dashboard/student/MyProgress";
import MyQuizzes from "./pages/dashboard/student/MyQuizzes";
import SavedNotes from "./pages/dashboard/student/SavedNotes";
import RegisteredEvents from "./pages/dashboard/student/RegisteredEvents";
import DiscussionForum from "./pages/dashboard/student/DiscussionForum";

// Faculty dashboard pages
import FacultyHome from "./pages/dashboard/faculty/FacultyHome";
import UploadNotes from "./pages/dashboard/faculty/UploadNotes";
import UploadVideos from "./pages/dashboard/faculty/UploadVideos";
import ManagePapers from "./pages/dashboard/faculty/ManagePapers";
import ManageEvents from "./pages/dashboard/faculty/ManageEvents";
import ManageQuizzes from "./pages/dashboard/faculty/ManageQuizzes";
import ManageInterviewPrep from "./pages/dashboard/faculty/ManageInterviewPrep";
import ManageFest from "./pages/dashboard/faculty/ManageFest";
import ManageTimetable from "./pages/dashboard/faculty/ManageTimetable";
import ManageCalendar from "./pages/dashboard/faculty/ManageCalendar";

// Admin dashboard pages
import AdminHome from "./pages/dashboard/admin/AdminHome";
import ManageUsers from "./pages/dashboard/admin/ManageUsers";
import ManageContent from "./pages/dashboard/admin/ManageContent";
import ManageAnnouncements from "./pages/dashboard/admin/ManageAnnouncements";
import SystemAnalytics from "./pages/dashboard/admin/SystemAnalytics";
import PlatformSettings from "./pages/dashboard/admin/PlatformSettings";
import ManageRegistrations from "./pages/dashboard/shared/ManageRegistrations";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public pages with top navbar */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Index />} />
              <Route path="/notes" element={<Notes />} />
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/interview-prep" element={<InterviewPrep />} />
              <Route path="/videos" element={<VideoReferences />} />
              <Route path="/papers" element={<QuestionPapers />} />
              <Route path="/events" element={<Events />} />
              <Route path="/timetable" element={<ExamTimetable />} />
              <Route path="/about-contact" element={<AboutContact />} />
            </Route>

            {/* Auth pages (no layout) */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/redirect" element={<Redirect />} />

            {/* Student Dashboard */}
            <Route path="/student" element={<ProtectedRoute allowedRole="student"><StudentDashboardLayout /></ProtectedRoute>}>
              <Route index element={<DashboardHome />} />
              <Route path="progress" element={<MyProgress />} />
              <Route path="my-quizzes" element={<MyQuizzes />} />
              <Route path="saved-notes" element={<SavedNotes />} />
              <Route path="registered-events" element={<RegisteredEvents />} />
              <Route path="forum" element={<DiscussionForum />} />
              <Route path="notes" element={<Notes />} />
              <Route path="quiz" element={<Quiz />} />
              <Route path="interview-prep" element={<InterviewPrep />} />
              <Route path="videos" element={<VideoReferences />} />
              <Route path="papers" element={<QuestionPapers />} />
              <Route path="events" element={<Events />} />
              <Route path="fest" element={<CollegeFest />} />
              <Route path="timetable" element={<ExamTimetable />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="gamification" element={<Gamification />} />
              <Route path="calendar" element={<AcademicCalendar />} />
              <Route path="planner" element={<StudyPlanner />} />
              <Route path="projects" element={<ProjectIdeas />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            {/* Faculty Dashboard */}
            <Route path="/faculty" element={<ProtectedRoute allowedRole="faculty"><FacultyDashboardLayout /></ProtectedRoute>}>
              <Route index element={<FacultyHome />} />
              <Route path="upload-notes" element={<UploadNotes />} />
              <Route path="upload-videos" element={<UploadVideos />} />
              <Route path="manage-papers" element={<ManagePapers />} />
              <Route path="manage-events" element={<ManageEvents />} />
              <Route path="manage-fest" element={<ManageFest />} />
              <Route path="manage-timetable" element={<ManageTimetable />} />
              <Route path="manage-calendar" element={<ManageCalendar />} />
              <Route path="manage-quizzes" element={<ManageQuizzes />} />
              <Route path="manage-interview-prep" element={<ManageInterviewPrep />} />
              <Route path="manage-registrations" element={<ManageRegistrations />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            {/* Admin Dashboard */}
            <Route path="/admin" element={<ProtectedRoute allowedRole="admin"><AdminDashboardLayout /></ProtectedRoute>}>
              <Route index element={<AdminHome />} />
              <Route path="users" element={<ManageUsers />} />
              <Route path="content" element={<ManageContent />} />
              <Route path="announcements" element={<ManageAnnouncements />} />
              <Route path="analytics" element={<SystemAnalytics />} />
              <Route path="settings" element={<PlatformSettings />} />
              <Route path="manage-events" element={<ManageEvents />} />
              <Route path="manage-fest" element={<ManageFest />} />
              <Route path="manage-timetable" element={<ManageTimetable />} />
              <Route path="manage-calendar" element={<ManageCalendar />} />
              <Route path="manage-registrations" element={<ManageRegistrations />} />
              <Route path="gamification" element={<Gamification />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            {/* Legacy redirect - keep /dashboard working */}
            <Route path="/dashboard" element={<ProtectedRoute allowedRole="student"><StudentDashboardLayout /></ProtectedRoute>}>
              <Route index element={<DashboardHome />} />
              <Route path="notes" element={<Notes />} />
              <Route path="quiz" element={<Quiz />} />
              <Route path="interview-prep" element={<InterviewPrep />} />
              <Route path="videos" element={<VideoReferences />} />
              <Route path="papers" element={<QuestionPapers />} />
              <Route path="events" element={<Events />} />
              <Route path="fest" element={<CollegeFest />} />
              <Route path="timetable" element={<ExamTimetable />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="gamification" element={<Gamification />} />
              <Route path="calendar" element={<AcademicCalendar />} />
              <Route path="planner" element={<StudyPlanner />} />
              <Route path="projects" element={<ProjectIdeas />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
