import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BackButton from '../components/BackButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import ChildTopbar from '../components/ChildTopbar.jsx';

export default function LessonPage() {
  const { id } = useParams();
  const { childToken, child } = useAuth();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [lockInfo, setLockInfo] = useState(null);

  useEffect(() => {
    api.getLesson(childToken, id).then(setLesson).catch((err) => setError(err.message));
  }, [childToken, id]);

  async function handleStart() {
    setBusy(true);
    setError('');
    setLockInfo(null);
    try {
      const { attemptId } = await api.startAttempt(childToken, id);
      navigate(`/attempts/${attemptId}/run`);
    } catch (err) {
      if (err.code === 'LESSON_LOCKED') setLockInfo(err.details);
      else setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (error) return <div className="center-screen error-text">{error}</div>;
  if (!lesson) return <div className="center-screen">Đang tải...</div>;

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <div className="container" style={{ maxWidth: 640 }}>
        <BackButton onClick={() => navigate(-1)} />
        <div className="card">
          <h1 style={{ fontSize: 34 }}>{lesson.title}</h1>
          {lesson.objective && <p className="muted">{lesson.objective}</p>}
          <p>Cần đạt tối thiểu <strong>{lesson.minPassScore}%</strong> để hoàn thành bài học.</p>
          <div className="mb-16">
            {lesson.exercises.map((e) => (
              <div key={e.id} className="badge mb-8" style={{ marginRight: 8 }}>
                {e.title}{e.mode === 'TIMED' ? `, ${e.timeLimitSec} giây` : ''}
              </div>
            ))}
          </div>
          {lockInfo && (
            <div className="notice bad mb-16"><div>
              Bài học đang bị khóa. Cần hoàn thành trước:
              <ul>
                {lockInfo.requiredLessons?.map((r, i) => (
                  <li key={i}>{r.title} (đạt ≥ {r.minScore}%)</li>
                ))}
              </ul>
            </div></div>
          )}
          <button className="btn btn-primary btn-block" disabled={busy} onClick={handleStart}>
            {busy ? 'Đang chuẩn bị...' : lesson.status === 'IN_PROGRESS' ? 'Tiếp tục học' : 'Bắt đầu học'}
          </button>
        </div>
      </div>
    </div>
  );
}
