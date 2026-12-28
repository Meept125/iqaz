import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import ChildTopbar from '../components/ChildTopbar.jsx';
import PageHeader from '../components/PageHeader.jsx';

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

  // Số câu lấy theo đề thật trên máy chủ; bảng AGE_GROUPS chỉ dùng khi chưa tải được.
  const questionCount = (g) => assessments?.find((a) => a.age_band === g.band)?.total_questions ?? g.questions;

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
      <PageHeader tone="coral" title="Cùng làm Test IQ nhé" pics={['🧠', '🧩', '🎯']}>
        Kết quả là hồ sơ tư duy tham khảo, không phải chẩn đoán y khoa hay tâm lý học.
      </PageHeader>
      <div className="container tone-coral" style={{ maxWidth: 960 }}>
        {error && <div className="error-text mb-16">{error}</div>}

        <h2 className="mb-16">Bé mấy tuổi?</h2>
        <div className="grid grid-3 mb-24">
          {AGE_GROUPS.map((g) => (
            <button key={g.label} type="button" className="choice" aria-pressed={selected?.label === g.label} onClick={() => { setSelected(g); setNotice(''); }}>
              <span className="tile-title">{g.label} tuổi</span>
              <small style={{ fontSize: 15 }}>{questionCount(g)} câu, khoảng {g.minutes} phút</small>
              <small style={{ fontSize: 15 }}>Mức độ: {g.level.toLowerCase()}</small>
            </button>
          ))}
        </div>

        {notice && <div className="notice hint mb-16">{notice}</div>}

        <button className="btn btn-primary" disabled={!selected || busy} onClick={handleStart}>
          {busy ? 'Đang chuẩn bị...' : selected ? `Bắt đầu bài ${selected.label} tuổi` : 'Chọn tuổi để bắt đầu'}
        </button>
      </div>
    </div>
  );
}
