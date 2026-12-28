import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import ChildTopbar from '../components/ChildTopbar.jsx';

const ACH_LABELS = {
  ACH_FIRST_LESSON: { icon: '🥇', name: 'Bước chân đầu tiên' },
  ACH_STREAK_7: { icon: '🔥', name: 'Học đều 7 ngày' },
  ACH_MATH_90: { icon: '🧮', name: 'Nhà toán học nhí' },
  ACH_NO_HINT: { icon: '💪', name: 'Tự lực' },
};

export default function ResultPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { childToken, child, setChild } = useAuth();
  const [result, setResult] = useState(location.state || null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (result) return;
    api.getAttemptResult(childToken, id).then(setResult).catch((err) => setError(err.message));
  }, [childToken, id, result]);

  useEffect(() => {
    // refresh XP/streak shown in the topbar after an attempt completes
    api.getHome(childToken, child.id).then((data) => setChild((prev) => ({ ...prev, ...data.child }))).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) return <div className="center-screen error-text">{error}</div>;
  if (!result) return <div className="center-screen">Đang tải kết quả...</div>;

  const passed = result.lessonCompleted;

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <div className="container text-center" style={{ maxWidth: 520 }}>
        <div style={{ fontSize: 64 }}>{passed ? '🎉' : '💪'}</div>
        <h2>{passed ? 'Hoàn thành bài học!' : 'Cố gắng thêm nhé!'}</h2>

        <div className="card">
          <div className="grid grid-3 mb-16">
            <Stat label="Điểm" value={`${Math.round(result.normalizedScore)}%`} />
            <Stat label="Độ chính xác" value={`${Math.round(result.accuracy)}%`} />
            <Stat label="XP nhận được" value={`+${result.xpEarned}`} />
          </div>

          {result.awardedAchievements?.length > 0 && (
            <div className="mb-16">
              <div className="muted mb-8" style={{ fontWeight: 700 }}>🏆 Thành tựu mới</div>
              <div className="flex gap-8" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
                {result.awardedAchievements.map((a) => (
                  <span key={a.code} className="badge">
                    {ACH_LABELS[a.code]?.icon || '🏅'} {ACH_LABELS[a.code]?.name || a.code}
                  </span>
                ))}
              </div>
            </div>
          )}

          {result.unlockedLessons?.length > 0 && (
            <div className="mb-16">
              <div className="muted mb-8" style={{ fontWeight: 700 }}>🔓 Mở khóa bài học mới</div>
              {result.unlockedLessons.map((l) => (
                <div key={l.id} className="badge" style={{ marginBottom: 6 }}>{l.title}</div>
              ))}
            </div>
          )}

          <div className="flex gap-12 mt-16" style={{ justifyContent: 'center' }}>
            <button className="btn btn-outline" onClick={() => navigate('/home')}>Về trang chủ</button>
            <button className="btn btn-primary" onClick={() => navigate('/progress')}>Xem tiến độ</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary)' }}>{value}</div>
      <div className="muted" style={{ fontSize: 12 }}>{label}</div>
    </div>
  );
}
