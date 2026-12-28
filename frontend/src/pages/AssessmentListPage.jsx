import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import ChildTopbar from '../components/ChildTopbar.jsx';

// UC-07: bảng nhóm tuổi + số câu/thời gian đề xuất (BR-IQ-*) - không phải chẩn đoán y khoa/tâm lý.
const AGE_GROUPS = [
  { label: '4–5', band: '2-5', questions: 12, minutes: 10, perQuestion: '50 giây', level: 'Rất cơ bản' },
  { label: '6–7', band: '6-10', questions: 18, minutes: 15, perQuestion: '50 giây', level: 'Cơ bản' },
  { label: '8–10', band: '6-10', questions: 24, minutes: 20, perQuestion: '50 giây', level: 'Trung bình' },
  { label: '11–13', band: '11-14', questions: 30, minutes: 25, perQuestion: '50 giây', level: 'Khá' },
  { label: '14–16', band: '15-17', questions: 35, minutes: 30, perQuestion: '51 giây', level: 'Khó' },
  { label: '17+', band: '18+', questions: 40, minutes: 30, perQuestion: '45 giây', level: 'Nâng cao' },
];

export default function AssessmentListPage() {
  const { childToken, child } = useAuth();
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.listAssessments(childToken).then((d) => setAssessments(d.assessments)).catch((err) => setError(err.message));
  }, [childToken]);

  async function handleStart() {
    if (!selected) return;
    setNotice('');
    setError('');
    const match = assessments?.find((a) => a.age_band === selected.band);
    if (!match) {
      setNotice(`Hiện chưa có đề Test IQ cho nhóm tuổi ${selected.label}, bé thử nhóm tuổi khác nhé!`);
      return;
    }
    setBusy(true);
    try {
      const { attemptId } = await api.startAssessment(childToken, match.id);
      navigate(`/assessment-attempts/${attemptId}/run`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <div className="container" style={{ maxWidth: 900 }}>
        <h1 style={{ fontSize: 28 }}>🧠 Cùng Test IQ nhé</h1>
        <p className="muted mb-24">Kết quả là hồ sơ tư duy tham khảo, không phải chẩn đoán y khoa hay tâm lý học.</p>
        {error && <div className="error-text mb-16">{error}</div>}

        <div className="card" style={{ display: 'flex', gap: 0, overflow: 'hidden', padding: 0 }}>
          <div
            style={{
              flex: '0 0 40%',
              minHeight: 260,
              background: 'linear-gradient(135deg, var(--primary) 0%, #8f7ff5 55%, var(--coral) 130%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 96,
            }}
          >
            🧠✨
          </div>
          <div style={{ flex: 1, padding: 26 }}>
            <h2 className="mt-0">Sẵn sàng cho {selected ? selected.questions : '...'} câu hỏi?</h2>
            <p className="muted">Chọn nhóm tuổi phù hợp để bắt đầu:</p>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ textAlign: 'left', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '8px 6px' }}>Độ tuổi</th>
                    <th style={{ padding: '8px 6px' }}>Số câu</th>
                    <th style={{ padding: '8px 6px' }}>⏱ Thời gian</th>
                    <th style={{ padding: '8px 6px' }}>TB/câu</th>
                    <th style={{ padding: '8px 6px' }}>Mức độ</th>
                  </tr>
                </thead>
                <tbody>
                  {AGE_GROUPS.map((g) => (
                    <tr
                      key={g.label}
                      onClick={() => setSelected(g)}
                      style={{
                        cursor: 'pointer',
                        borderTop: '1px solid var(--border)',
                        background: selected?.label === g.label ? '#efeeff' : 'transparent',
                      }}
                    >
                      <td style={{ padding: '10px 6px', fontWeight: 700 }}>{g.label}</td>
                      <td style={{ padding: '10px 6px' }}>{g.questions} câu</td>
                      <td style={{ padding: '10px 6px', fontWeight: 700 }}>{g.minutes} phút</td>
                      <td style={{ padding: '10px 6px' }}>{g.perQuestion}</td>
                      <td style={{ padding: '10px 6px' }}>{g.level}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {notice && <div className="badge mt-16">{notice}</div>}

            <button className="btn btn-primary mt-16" disabled={!selected || busy} onClick={handleStart}>
              {busy ? 'Đang chuẩn bị...' : 'Bắt đầu'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
