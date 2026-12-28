import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import QuestionRenderer from '../components/QuestionRenderer.jsx';
import ChildTopbar from '../components/ChildTopbar.jsx';

export default function AssessmentRunnerPage() {
  const { id: attemptId } = useParams();
  const { childToken, child } = useAuth();
  const navigate = useNavigate();

  const [progress, setProgress] = useState({ answered: 0, total: 0 });
  const [question, setQuestion] = useState(null);
  const [answerValue, setAnswerValue] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const loadNext = useCallback(async () => {
    setError('');
    setAnswerValue(null);
    const data = await api.nextAssessmentQuestion(childToken, attemptId);
    setProgress(data.progress);
    if (data.done) {
      const result = await api.submitAssessment(childToken, attemptId);
      navigate(`/assessment-attempts/${attemptId}/result`, { state: result, replace: true });
      return;
    }
    setQuestion(data.question);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [childToken, attemptId, navigate]);

  useEffect(() => {
    loadNext().catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleNext() {
    setBusy(true);
    setError('');
    try {
      await api.saveAssessmentAnswer(childToken, attemptId, question.id, answerValue);
      await loadNext();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (error) return <div className="center-screen error-text">{error}</div>;
  if (!question) return <div className="center-screen">Đang tải câu hỏi...</div>;

  const pct = progress.total ? Math.round((progress.answered / progress.total) * 100) : 0;

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <div className="container" style={{ maxWidth: 640 }}>
        <div className="flex-between mb-8">
          <span className="muted">Câu {progress.answered + 1}/{progress.total}</span>
        </div>
        <div className="progress-track mb-24">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="card">
          <h3 className="mt-0">{question.prompt}</h3>
          <QuestionRenderer question={question} value={answerValue} onChange={setAnswerValue} feedback={null} />
          <div className="flex-between mt-24">
            <div />
            <button className="btn btn-primary" disabled={busy || !answerValue} onClick={handleNext}>
              {busy ? 'Đang lưu...' : 'Câu tiếp theo →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
