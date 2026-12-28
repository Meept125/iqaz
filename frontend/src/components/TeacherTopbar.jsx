import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function TeacherTopbar({ activeTab }) {
  const { user, logout } = useAuth();
  return (
    <div className="topbar">
      <Link to="/teacher" className="brand">
        <img src="/logo-icon.png" alt="" className="brand-icon" />
        IQAZ Kids · Giáo viên
      </Link>
      <div className="flex gap-12" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
        <span className="muted">{user?.email}</span>
        <Link
          to="/teacher#lop-hoc-cua-toi"
          className={`btn btn-sm ${activeTab === 'lop-hoc-cua-toi' ? 'btn-outline' : 'btn-ghost'}`}
        >
          Lớp học của tôi
        </Link>
        <Link
          to="/teacher#de-cua-toi"
          className={`btn btn-sm ${activeTab === 'de-cua-toi' ? 'btn-outline' : 'btn-ghost'}`}
        >
          Đề của tôi
        </Link>
        <button className="btn btn-ghost btn-sm" onClick={logout}>Đăng xuất</button>
      </div>
    </div>
  );
}
