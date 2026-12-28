import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

export default function ParentDashboardPage() {
  const { userToken, user, logout } = useAuth();
  const [children, setChildren] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [report, setReport] = useState(null);
  const [rangeDays, setRangeDays] = useState(7);
  const [error, setError] = useState('');

  useEffect(() => {
    api.listChildren(userToken).then(({ children: list }) => {
      setChildren(list);
      if (list.length) setSelectedId(list[0].id);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setReport(null);
    api.getParentReport(userToken, selectedId, rangeDays).then(setReport).catch((err) => setError(err.message));
  }, [selectedId, rangeDays, userToken]);

  return (
    <div className="app-shell">
      <div className="topbar">
        <Link to="/" className="brand">🎈 IQAZ Kids · Phụ huynh</Link>
        <div className="flex gap-12" style={{ alignItems: 'center' }}>
          <span className="muted">{user?.email}</span>
          <Link to="/children" className="btn btn-ghost btn-sm">Hồ sơ trẻ</Link>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Đăng xuất</button>
        </div>
      </div>
      <div className="container" style={{ maxWidth: 720 }}>
        <div className="page-banner mb-24">
          <img src="/banner-hero.jpg" alt="IQAZ Kids - Phát triển tư duy" />
        </div>

        <h2>Báo cáo học tập</h2>

        <div className="flex gap-12 mb-24" style={{ alignItems: 'center' }}>
          <select className="input" style={{ maxWidth: 220 }} value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
            {children.map((c) => (
              <option key={c.id} value={c.id}>{c.nickname}</option>
            ))}
          </select>
          <select className="input" style={{ maxWidth: 160 }} value={rangeDays} onChange={(e) => setRangeDays(Number(e.target.value))}>
            <option value={7}>7 ngày qua</option>
            <option value={30}>30 ngày qua</option>
          </select>
        </div>

        {error && <div className="error-text">{error}</div>}

        {report && report.insufficientData && (
          <div className="card">
            <p className="muted">{report.message}</p>
            <p>Chuỗi ngày học hiện tại: 🔥 {report.streak}</p>
          </div>
        )}

        {report && !report.insufficientData && (
          <>
            <div className="card mb-24">
              <div className="grid grid-3">
                <Stat label="Thời gian học" value={`${report.minutesLearned} phút`} />
                <Stat label="Bài hoàn thành" value={report.completedLessons} />
                <Stat label="Độ chính xác" value={`${report.accuracy}%`} />
                <Stat label="Streak hiện tại" value={`🔥 ${report.streak}`} />
                <Stat label="Streak tốt nhất" value={`🏆 ${report.bestStreak}`} />
              </div>
            </div>

            <div className="grid grid-2 mb-24">
              <div className="card-sm" style={{ border: '2px solid var(--border)' }}>
                <h4 className="mt-0">✅ Điểm mạnh</h4>
                {report.strengths.length === 0 && <p className="muted">Chưa đủ dữ liệu.</p>}
                {report.strengths.map((s, i) => (
                  <div key={i} className="flex-between"><span>{s.skill}</span><span>{s.accuracy}%</span></div>
                ))}
              </div>
              <div className="card-sm" style={{ border: '2px solid var(--border)' }}>
                <h4 className="mt-0">📘 Cần luyện thêm</h4>
                {report.needsPractice.length === 0 && <p className="muted">Chưa đủ dữ liệu.</p>}
                {report.needsPractice.map((s, i) => (
                  <div key={i} className="flex-between"><span>{s.skill}</span><span>{s.accuracy}%</span></div>
                ))}
              </div>
            </div>

            <div className="card">
              <h4 className="mt-0">💡 Đề xuất cho tuần tới</h4>
              <ul>
                {report.suggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--primary)' }}>{value}</div>
      <div className="muted" style={{ fontSize: 12 }}>{label}</div>
    </div>
  );
}
