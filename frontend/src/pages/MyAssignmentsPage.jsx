import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import ChildTopbar from '../components/ChildTopbar.jsx';

const STATUS_LABEL = { NOT_STARTED: 'Chưa làm', IN_PROGRESS: 'Đang làm', COMPLETED: 'Đã hoàn thành' };

// FR: học sinh làm bài tập được thầy giáo giao trong lớp - tái sử dụng nguyên vẹn
// ExerciseRunnerPage/ResultPage vì attemptId ở đây được chấm bằng cùng Question Engine.
export default function MyAssignmentsPage() {
  const { childToken, child } = useAuth();
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    api.student.listAssignments(childToken).then((d) => setAssignments(d.assignments)).catch((err) => setError(err.message));
  }, [childToken]);

  async function start(assignmentId) {
    setBusyId(assignmentId);
    setError('');
    try {
      const { attempt } = await api.student.startAssignment(childToken, assignmentId);
      navigate(`/attempts/${attempt.id}/run`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <div className="container">
        <h2>📚 Bài tập được giao</h2>
        {error && <div className="error-text mb-16">{error}</div>}

        {assignments.length === 0 && (
          <p className="muted">Chưa có bài tập nào. Hãy tham gia lớp học để nhận bài tập từ thầy cô nhé!</p>
        )}

        <div className="grid grid-3">
          {assignments.map((a) => (
            <div key={a.id} className="card-sm" style={{ border: '2px solid var(--border)' }}>
              <div style={{ fontWeight: 700 }}>{a.title}</div>
              <div className="muted" style={{ fontSize: 12 }}>{a.className}</div>
              {a.dueAt && <div className="muted" style={{ fontSize: 12 }}>Hạn: {new Date(a.dueAt).toLocaleDateString('vi-VN')}</div>}
              <div className="mt-8">
                <span className={`status-chip status-${a.status === 'COMPLETED' ? 'PUBLISHED' : 'DRAFT'}`}>{STATUS_LABEL[a.status]}</span>
                {a.score != null && <span className="muted" style={{ marginLeft: 8 }}>{Math.round(a.score)}%</span>}
              </div>
              <button
                className="btn btn-primary btn-sm mt-16"
                disabled={busyId === a.id}
                onClick={() => start(a.id)}
              >
                {a.status === 'COMPLETED' ? 'Làm lại' : busyId === a.id ? 'Đang mở...' : 'Làm bài'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
