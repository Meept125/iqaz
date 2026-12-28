import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import StaffTopbar from './StaffTopbar.jsx';

export default function TeacherTopbar({ activeTab }) {
  const { user, logout } = useAuth();
  const cls = (tab) => `nav-item tone-blue${activeTab === tab ? ' active' : ''}`;
  return (
    <StaffTopbar home="/teacher" role="Giáo viên" email={user?.email} onLogout={logout}>
      <Link to="/teacher#lop-hoc-cua-toi" className={cls('lop-hoc-cua-toi')}>Lớp học của tôi</Link>
      <Link to="/teacher#de-cua-toi" className={cls('de-cua-toi')}>Đề của tôi</Link>
    </StaffTopbar>
  );
}
