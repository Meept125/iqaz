import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import ChildTopbar from '../components/ChildTopbar.jsx';

const DIMENSION_NAMES = {
  LOGIC: 'Suy luận logic',
  VERBAL: 'Ngôn ngữ',
  VISUAL: 'Quan sát hình ảnh',
  MEMORY: 'Ghi nhớ',
  SPATIAL: 'Không gian',
  NUMERICAL: 'Tư duy số',
};

export default function AssessmentResultPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { childToken, child } = useAuth();
  const [result, setResult] = useState(location.state || null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (result) return;
    api.getAssessmentResult(childToken, id).then(setResult).catch((err) => setError(err.message));
  }, [childToken, id, result]);

  if (error) return <div className="center-screen error-text">{error}</div>;
  if (!result) return <div className="center-screen">Đang tải kết quả...</div>;

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <div className="container" style={{ maxWidth: 640 }}>
        <h2>🧠 Hồ sơ tư duy của {child.nickname}</h2>
        <div className="card mb-16">
          {result.dimensions.map((d) => (
            <div key={d.dimension} className="mb-16">
              <div className="flex-between mb-8">
                <strong>{DIMENSION_NAMES[d.dimension] || d.dimension}</strong>
                <span className="badge">{d.label}</span>
              </div>
              {d.score != null && (
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${d.score}%` }} />
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="card" style={{ background: '#fff8e6' }}>
          <p className="muted" style={{ margin: 0 }}>⚠️ {result.disclaimer}</p>
        </div>
        <button className="btn btn-primary mt-16" onClick={() => navigate('/home')}>Về trang chủ</button>
      </div>
    </div>
  );
}
