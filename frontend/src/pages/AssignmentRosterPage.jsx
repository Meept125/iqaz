import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import TeacherTopbar from '../components/TeacherTopbar.jsx';

const STATUS_LABEL = { NOT_STARTED: 'Chưa làm', IN_PROGRESS: 'Đang làm', COMPLETED: 'Đã nộp' };

export default function AssignmentRosterPage() {
  const { id: assignmentId } = useParams();
  const { userToken } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.teacher.getRoster(userToken, assignmentId).then(setData).catch((err) => setError(err.message));
  }, [userToken, assignmentId]);

  if (error) return <div className="center-screen error-text">{error}</div>;
  if (!data) return <div className="center-screen">Đang tải...</div>;

  const { assignment, roster } = data;
  const completed = roster.filter((r) => r.status === 'COMPLETED');
  const avgScore = completed.length ? Math.round(completed.reduce((s, r) => s + r.score, 0) / completed.length) : null;

  return (
    <div className="app-shell">
      <TeacherTopbar />
      <div className="container">
        <Link to={`/teacher/classes/${assignment.class_id}`} className="muted">← Về lớp học</Link>
        <h2 className="mt-8">{assignment.title}</h2>
        {assignment.instructions && <p className="muted">{assignment.instructions}</p>}

        <div className="flex gap-12 mb-16">
          <span className="badge">{completed.length}/{roster.length} đã nộp</span>
          {avgScore != null && <span className="badge badge-xp">Điểm TB: {avgScore}%</span>}
        </div>

        <div className="card">
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead><tr><th>Học sinh</th><th>Trạng thái</th><th>Điểm</th><th>Nộp lúc</th></tr></thead>
              <tbody>
                {roster.map((r) => (
                  <tr key={r.childId}>
                    <td>{r.avatar || '🙂'} {r.nickname}</td>
                    <td><span className={`status-chip status-${r.status === 'COMPLETED' ? 'PUBLISHED' : 'DRAFT'}`}>{STATUS_LABEL[r.status]}</span></td>
                    <td>{r.score != null ? `${Math.round(r.score)}%` : '—'}</td>
                    <td>{r.submittedAt ? new Date(r.submittedAt).toLocaleString('vi-VN') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
