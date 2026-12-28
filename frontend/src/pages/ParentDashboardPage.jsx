import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StaffTopbar from '../components/StaffTopbar.jsx';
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
      <StaffTopbar home="/children" role="Phụ huynh" email={user?.email} onLogout={logout}>
        <Link to="/parent" className="nav-item tone-blue active">Báo cáo học tập</Link>
        <Link to="/children" className="nav-item tone-blue">Hồ sơ của bé</Link>
      </StaffTopbar>
      <div className="container" style={{ maxWidth: 960 }}>
        <div className="section-head">
          <h1>Báo cáo học tập</h1>
          <div className="flex gap-12">
            <select className="input" aria-label="Chọn bé" style={{ width: 'auto' }} value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
              {children.map((c) => (
                <option key={c.id} value={c.id}>{c.nickname}</option>
              ))}
            </select>
            <select className="input" aria-label="Khoảng thời gian" style={{ width: 'auto' }} value={rangeDays} onChange={(e) => setRangeDays(Number(e.target.value))}>
              <option value={7}>7 ngày qua</option>
              <option value={30}>30 ngày qua</option>
            </select>
          </div>
        </div>

        {error && <div className="error-text">{error}</div>}

        {report && report.insufficientData && (
          <div className="card">
            <p className="muted">{report.message}</p>
            <p>Chuỗi ngày học hiện tại: <strong>{report.streak} ngày</strong></p>
          </div>
        )}

        {report && !report.insufficientData && (
          <>
            <div className="card mb-24">
              <div className="grid grid-stats">
                <Stat label="Thời gian học" value={`${report.minutesLearned} phút`} />
                <Stat label="Bài hoàn thành" value={report.completedLessons} />
                <Stat label="Độ chính xác" value={`${report.accuracy}%`} />
                <Stat label="Chuỗi ngày hiện tại" value={`${report.streak} ngày`} />
                <Stat label="Chuỗi dài nhất" value={`${report.bestStreak} ngày`} />
              </div>
            </div>

            <div className="grid grid-2 mb-24">
              <div className="card">
                <h3 className="mt-0">Điểm mạnh</h3>
                {report.strengths.length === 0 && <p className="muted">Chưa đủ dữ liệu.</p>}
                {report.strengths.map((s, i) => (
                  <div key={i} className="flex-between"><span>{s.skill}</span><span>{s.accuracy}%</span></div>
                ))}
              </div>
              <div className="card">
                <h3 className="mt-0">Cần luyện thêm</h3>
                {report.needsPractice.length === 0 && <p className="muted">Chưa đủ dữ liệu.</p>}
                {report.needsPractice.map((s, i) => (
                  <div key={i} className="flex-between"><span>{s.skill}</span><span>{s.accuracy}%</span></div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="mt-0">Đề xuất cho tuần tới</h3>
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
    <div className="stat">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}
