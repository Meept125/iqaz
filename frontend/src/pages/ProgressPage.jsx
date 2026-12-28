import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import Pic from '../components/Pic.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import ChildTopbar from '../components/ChildTopbar.jsx';

const LABEL_META = {
  INSUFFICIENT_DATA: { text: 'Chưa đủ dữ liệu', color: 'var(--text-muted)' },
  NEEDS_PRACTICE: { text: 'Cần luyện thêm', color: 'var(--warning)' },
  DEVELOPING: { text: 'Đang tiến bộ', color: 'var(--primary)' },
  STRENGTH: { text: 'Điểm mạnh', color: 'var(--success)' },
};

const MISSION_THEME = {
  CONTINUE_LESSON: { label: 'Học tiếp', tint: 'sky', icon: '📚' },
  RECOMMENDATION: { label: 'Gợi ý cho bé', tint: 'peach', icon: '💡' },
};
const DEFAULT_MISSION_THEME = { label: 'Bài tiếp theo', tint: 'mint', icon: '🚀' };

export default function ProgressPage() {
  const { childToken, child } = useAuth();
  const navigate = useNavigate();
  const [skills, setSkills] = useState(null);
  const [recos, setRecos] = useState([]);
  const [home, setHome] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.getProgress(childToken, child.id),
      api.getRecommendations(childToken, child.id),
      api.getHome(childToken, child.id),
    ])
      .then(([p, r, h]) => {
        setSkills(p.skills);
        setRecos(r.recommendations);
        setHome(h);
      })
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) return <div className="center-screen error-text">{error}</div>;
  if (!skills || !home) return <div className="center-screen">Đang tải...</div>;

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <PageHeader tone="blue" title="Bài học hôm nay" pics={['🎯', '📚', '🚀']} width={1000}>
        {home.child.currentStreak > 0
          ? `${home.child.nickname} đang giữ chuỗi ${home.child.currentStreak} ngày học liên tiếp.`
          : `${home.child.nickname} ơi, chọn một bài để bắt đầu nhé!`}
      </PageHeader>
      <div className="container" style={{ maxWidth: 1000 }}>
        {home.todayMissions.length === 0 && (
          <div className="card mb-24">
            <p className="mt-0">Hôm nay chưa có bài gợi ý. Bé vào mục Lớp 1-5 để tự chọn bài nhé!</p>
            <button className="btn btn-primary" onClick={() => navigate('/grades')}>Chọn bài học</button>
          </div>
        )}
        <div className="grid grid-3 mb-24">
          {home.todayMissions.map((m, i) => (
            <MissionCard key={i} mission={m} onNavigate={navigate} />
          ))}
        </div>

        <h2 className="mt-40 mb-16">Tiến độ của {child.nickname}</h2>

        {recos.length > 0 && (
          <div className="card mb-24">
            <h3 className="mt-0">Gợi ý luyện tập</h3>
            {recos.map((r, i) => (
              <div key={i} className="flex-between mb-8">
                <span>{r.title}</span>
                
              </div>
            ))}
          </div>
        )}

        <div className="card">
          <h3 className="mt-0">Kỹ năng</h3>
          {skills.length === 0 && <p className="muted">Bé chưa làm bài nào để có dữ liệu kỹ năng.</p>}
          {skills.map((s) => {
            const meta = LABEL_META[s.label];
            return (
              <div key={s.skillCode} className="mb-16">
                <div className="flex-between mb-8">
                  <strong>{s.skillName}</strong>
                  <span className="small" style={{ color: meta.color, fontWeight: 600 }}>{meta.text}</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${s.rollingAccuracy}%` }} />
                </div>
                <div className="muted small mt-8">
                  Đúng {s.rollingAccuracy}% trong {s.samples} câu, {s.attempts} lượt làm bài
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MissionCard({ mission, onNavigate }) {
  const theme = MISSION_THEME[mission.type] || DEFAULT_MISSION_THEME;
  return (
    <div className={`thumb-card tint-${theme.tint}`}>
      <div className="thumb"><Pic char={theme.icon} size={72} /></div>
      <div className="thumb-body">
        <span className="muted small">{theme.label}</span>
        <div className="thumb-title">{mission.title || 'Bài học đang dở'}</div>
        <div className="thumb-foot">
          <button className="btn btn-primary btn-sm" onClick={() => onNavigate(`/lessons/${mission.lessonId}`)}>Vào học</button>
        </div>
      </div>
    </div>
  );
}
