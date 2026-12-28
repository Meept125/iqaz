import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import ChildTopbar from '../components/ChildTopbar.jsx';

// FR: học sinh tham gia lớp học bằng mã do thầy giáo cung cấp.
export default function JoinClassPage() {
  const { childToken, child } = useAuth();
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  function refresh() {
    api.student.listClasses(childToken).then((d) => setClasses(d.classes)).catch((err) => setError(err.message));
  }

  useEffect(refresh, [childToken]);

  async function handleJoin(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { class: cls } = await api.student.joinClass(childToken, joinCode.trim());
      setMessage(`Đã tham gia lớp "${cls.name}"!`);
      setJoinCode('');
      refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <div className="container" style={{ maxWidth: 640 }}>
        <h2>🏫 Lớp học của em</h2>

        <div className="card mb-24">
          <h3 className="mt-0">Tham gia lớp mới</h3>
          <form onSubmit={handleJoin} className="flex gap-8">
            <input
              className="input"
              placeholder="Nhập mã lớp (VD: V9EESX)"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              required
            />
            <button className="btn btn-primary" disabled={busy} type="submit">
              {busy ? 'Đang tham gia...' : 'Tham gia'}
            </button>
          </form>
          {message && <div className="badge mt-16">{message}</div>}
          {error && <div className="error-text mt-16">{error}</div>}
        </div>

        <div className="flex-col gap-8">
          {classes.map((c) => (
            <div key={c.id} className="card-sm" style={{ border: '2px solid var(--border)' }}>
              <div style={{ fontWeight: 700 }}>{c.name}</div>
              <div className="muted" style={{ fontSize: 13 }}>Giáo viên: {c.teacher_email}</div>
            </div>
          ))}
          {classes.length === 0 && <p className="muted">Em chưa tham gia lớp nào.</p>}
        </div>

        {classes.length > 0 && (
          <button className="btn btn-outline mt-24" onClick={() => navigate('/assignments')}>
            Xem bài tập được giao →
          </button>
        )}
      </div>
    </div>
  );
}
