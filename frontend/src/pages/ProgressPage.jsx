import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  CONTINUE_LESSON: { label: 'TIẾP TỤC HỌC', gradient: 'linear-gradient(135deg, #6a5cf2, #9b8ffb)', icon: '📚' },
  RECOMMENDATION: { label: 'GỢI Ý CHO BÉ', gradient: 'linear-gradient(135deg, #ff8a75, #ffb199)', icon: '💡' },
};
const DEFAULT_MISSION_THEME = { label: 'BÀI TIẾP THEO', gradient: 'linear-gradient(135deg, #16a672, #5fd6a4)', icon: '🚀' };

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

  const [firstMission, ...restMissions] = home.todayMissions;

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <div className="container" style={{ maxWidth: 720 }}>
        <div className="hero-banner mb-24">
          <div>
            <h2>Chào {home.child.nickname} {home.child.avatar}!</h2>
            <p>
              {home.child.currentStreak > 0
                ? `Bé đang giữ chuỗi ${home.child.currentStreak} ngày học liên tiếp, cố lên nhé! 🔥`
                : 'Hôm nay bé đã sẵn sàng chinh phục thử thách mới chưa? 🚀'}
            </p>
          </div>
          <div className="hero-emoji">🌈</div>
        </div>

        <div className="card mb-24">
          <h3 className="mt-0">🎯 Hành trình hôm nay</h3>
          {home.todayMissions.length === 0 && <p className="muted">Chưa có nhiệm vụ nào, hãy khám phá Learning Map bên dưới!</p>}

          {firstMission && <MissionCard mission={firstMission} featured onNavigate={navigate} />}

          {restMissions.length > 0 && (
            <div className="grid grid-3 mt-16">
              {restMissions.map((m, i) => (
                <MissionCard key={i} mission={m} onNavigate={navigate} />
              ))}
            </div>
          )}
        </div>

        <h2>Tiến độ học tập của {child.nickname}</h2>

        {recos.length > 0 && (
          <div className="card mb-24">
            <h3 className="mt-0">📌 Gợi ý luyện tập</h3>
            {recos.map((r, i) => (
              <div key={i} className="flex-between mb-8">
                <span>{r.title}</span>
                <span className="badge">{r.reasonCode}</span>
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
                  <span className="badge" style={{ color: meta.color }}>{meta.text}</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${s.rollingAccuracy}%` }} />
                </div>
                <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                  Độ chính xác: {s.rollingAccuracy}% · {s.samples} câu · {s.attempts} lượt làm bài
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MissionCard({ mission, featured, onNavigate }) {
  const theme = MISSION_THEME[mission.type] || DEFAULT_MISSION_THEME;
  return (
    <div className={`thumb-card mission-card ${featured ? 'featured mb-16' : ''}`}>
      <div className="thumb" style={{ background: theme.gradient }}>
        <span className="thumb-icon">{theme.icon}</span>
      </div>
      <div className="thumb-body">
        <div className="muted" style={{ fontSize: 12, fontWeight: 700 }}>{theme.label}</div>
        <div style={{ fontWeight: 700, fontSize: featured ? 20 : 15 }}>{mission.title || 'Bài học đang dở'}</div>
        <button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => onNavigate(`/lessons/${mission.lessonId}`)}>
          Vào học
        </button>
      </div>
    </div>
  );
}
