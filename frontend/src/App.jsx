import { useCallback, useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';

import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ChildSelectPage from './pages/ChildSelectPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LessonPage from './pages/LessonPage.jsx';
import ExerciseRunnerPage from './pages/ExerciseRunnerPage.jsx';
import ResultPage from './pages/ResultPage.jsx';
import ProgressPage from './pages/ProgressPage.jsx';
import ParentDashboardPage from './pages/ParentDashboardPage.jsx';
import AssessmentListPage from './pages/AssessmentListPage.jsx';
import AssessmentRunnerPage from './pages/AssessmentRunnerPage.jsx';
import AssessmentResultPage from './pages/AssessmentResultPage.jsx';
import ExplorePage from './pages/ExplorePage.jsx';
import GradesPage from './pages/GradesPage.jsx';
import StoriesPage from './pages/StoriesPage.jsx';
import GamesPage from './pages/GamesPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import AdminContentPage from './pages/AdminContentPage.jsx';
import JoinClassPage from './pages/JoinClassPage.jsx';
import MyAssignmentsPage from './pages/MyAssignmentsPage.jsx';
import TeacherDashboardPage from './pages/TeacherDashboardPage.jsx';
import ClassDetailPage from './pages/ClassDetailPage.jsx';
import TeacherExercisePage from './pages/TeacherExercisePage.jsx';
import AssignmentRosterPage from './pages/AssignmentRosterPage.jsx';

function RequireUser({ children }) {
  const { userToken, loading } = useAuth();
  if (loading) return <div className="center-screen">Đang tải...</div>;
  if (!userToken) return <Navigate to="/login" replace />;
  return children;
}

// Chưa đăng nhập vẫn học được: tạo hồ sơ khách rồi vào thẳng trang bé đang mở.
function GuestStart() {
  const { startGuest } = useAuth();
  const [error, setError] = useState('');
  const start = useCallback(() => {
    setError('');
    startGuest().catch((err) => setError(err.message || 'Không kết nối được máy chủ'));
  }, [startGuest]);
  useEffect(start, [start]);
  if (!error) return <div className="center-screen">Đang chuẩn bị bài học...</div>;
  return (
    <div className="center-screen flex-col gap-16">
      <div>Chưa vào học được: {error}</div>
      <button className="btn btn-primary" onClick={start}>Thử lại</button>
    </div>
  );
}

function RequireChild({ children }) {
  const { userToken, childToken, loading, needsLogin } = useAuth();
  if (loading) return <div className="center-screen">Đang tải...</div>;
  if (!userToken) return needsLogin ? <Navigate to="/login" replace /> : <GuestStart />;
  if (!childToken) return <Navigate to="/children" replace />;
  return children;
}

function RequireRole({ roles, children }) {
  const { userToken, user, loading } = useAuth();
  if (loading) return <div className="center-screen">Đang tải...</div>;
  if (!userToken) return <Navigate to="/login" replace />;
  if (!user || !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/children" element={<RequireUser><ChildSelectPage /></RequireUser>} />
      <Route path="/home" element={<RequireChild><HomePage /></RequireChild>} />
      <Route path="/lessons/:id" element={<RequireChild><LessonPage /></RequireChild>} />
      <Route path="/attempts/:id/run" element={<RequireChild><ExerciseRunnerPage /></RequireChild>} />
      <Route path="/attempts/:id/result" element={<RequireChild><ResultPage /></RequireChild>} />
      <Route path="/progress" element={<RequireChild><ProgressPage /></RequireChild>} />

      <Route path="/assessments" element={<RequireChild><AssessmentListPage /></RequireChild>} />
      <Route path="/assessment-attempts/:id/run" element={<RequireChild><AssessmentRunnerPage /></RequireChild>} />
      <Route path="/assessment-attempts/:id/result" element={<RequireChild><AssessmentResultPage /></RequireChild>} />

      {/* Menu chính mới: Bé khám phá / Lớp 1-5 / Truyện online / Game vui / Hồ sơ */}
      <Route path="/explore" element={<RequireChild><ExplorePage /></RequireChild>} />
      <Route path="/grades" element={<RequireChild><GradesPage /></RequireChild>} />
      <Route path="/stories" element={<RequireChild><StoriesPage /></RequireChild>} />
      <Route path="/games" element={<RequireChild><GamesPage /></RequireChild>} />
      <Route path="/profile" element={<RequireChild><ProfilePage /></RequireChild>} />

      <Route path="/parent" element={<RequireRole roles={['PARENT', 'ADMIN']}><ParentDashboardPage /></RequireRole>} />

      <Route path="/admin" element={<RequireRole roles={['ADMIN', 'CONTENT_EDITOR']}><AdminDashboardPage /></RequireRole>} />
      <Route path="/admin/content" element={<RequireRole roles={['ADMIN', 'CONTENT_EDITOR']}><AdminContentPage /></RequireRole>} />

      {/* Classroom: hoc sinh tham gia lop bang ma va lam bai tap duoc giao (dung chung child token) */}
      <Route path="/join-class" element={<RequireChild><JoinClassPage /></RequireChild>} />
      <Route path="/assignments" element={<RequireChild><MyAssignmentsPage /></RequireChild>} />

      {/* Classroom: thay giao mo lop, up de, giao bai tap, xem ket qua */}
      <Route path="/teacher" element={<RequireRole roles={['TEACHER']}><TeacherDashboardPage /></RequireRole>} />
      <Route path="/teacher/classes/:id" element={<RequireRole roles={['TEACHER']}><ClassDetailPage /></RequireRole>} />
      <Route path="/teacher/exercises/:id" element={<RequireRole roles={['TEACHER']}><TeacherExercisePage /></RequireRole>} />
      <Route path="/teacher/assignments/:id/roster" element={<RequireRole roles={['TEACHER']}><AssignmentRosterPage /></RequireRole>} />

      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
}

function RootRedirect() {
  const { userToken, user, childToken, loading, needsLogin } = useAuth();
  if (loading) return <div className="center-screen">Đang tải...</div>;
  if (!userToken) return <Navigate to={needsLogin ? '/login' : '/home'} replace />;
  if (user?.role === 'ADMIN' || user?.role === 'CONTENT_EDITOR') return <Navigate to="/admin" replace />;
  if (user?.role === 'TEACHER') return <Navigate to="/teacher" replace />;
  if (childToken) return <Navigate to="/home" replace />;
  return <Navigate to="/children" replace />;
}
