import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StaffTopbar from '../components/StaffTopbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

export default function AdminDashboardPage() {
  const { userToken, user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.admin.dashboard(userToken).then(setStats).catch((err) => setError(err.message));
  }, [userToken]);

  return (
    <div className="app-shell">
      <StaffTopbar home="/admin" role="Quản trị" email={user?.email} onLogout={logout}>
        <Link to="/admin" className="nav-item tone-blue active">Tổng quan</Link>
        <Link to="/admin/content" className="nav-item tone-blue">Quản lý nội dung</Link>
      </StaffTopbar>
      <div className="container">
        <h1 className="mb-24">Tổng quan hệ thống</h1>
        {error && <div className="error-text">{error}</div>}
        {!stats ? (
          <p>Đang tải...</p>
        ) : (
          <>
            <div className="grid grid-3 mb-24">
              <StatCard label="Người dùng" value={stats.users} />
              <StatCard label="Hồ sơ trẻ" value={stats.children} />
              <StatCard label="Lượt làm bài" value={stats.attempts} />
              <StatCard label="Đã hoàn thành" value={stats.completedAttempts} />
              <StatCard label="Bài học đã xuất bản" value={stats.publishedLessons} />
              <StatCard label="Bài học nháp" value={stats.draftLessons} />
              <StatCard label="Câu hỏi đã xuất bản" value={stats.publishedQuestions} />
              <StatCard label="Câu hỏi nháp" value={stats.draftQuestions} />
            </div>

            <div className="card">
              <h3 className="mt-0">Hoạt động gần đây</h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr><th>Thời gian</th><th>Hành động</th><th>Đối tượng</th><th>ID</th></tr>
                  </thead>
                  <tbody>
                    {stats.recentAudit.map((a) => (
                      <tr key={a.id}>
                        <td>{a.created_at}</td>
                        <td>{a.action}</td>
                        <td>{a.entity_type}</td>
                        <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{a.entity_id}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="card-sm stat">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}
