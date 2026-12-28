import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Lightbulb } from 'lucide-react';
import Pic from '../components/Pic.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import QuestionRenderer from '../components/QuestionRenderer.jsx';
import ChildTopbar from '../components/ChildTopbar.jsx';

const DIFFICULTY = { EASY: 'Dễ', MEDIUM: 'Vừa', HARD: 'Khó' };

export default function ExerciseRunnerPage() {
  const { id: attemptId } = useParams();
  const { childToken, child } = useAuth();
  const navigate = useNavigate();

  const [progress, setProgress] = useState({ answered: 0, total: 0 });
  const [question, setQuestion] = useState(null);
  const [answerValue, setAnswerValue] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [hint, setHint] = useState(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [startedAt, setStartedAt] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const loadNext = useCallback(async () => {
    setError('');
    setFeedback(null);
    setHint(null);
    setHintsUsed(0);
    setAnswerValue(null);
    const data = await api.nextQuestion(childToken, attemptId);
    setProgress(data.progress);
    if (data.done) {
      const result = await api.submitAttempt(childToken, attemptId);
      navigate(`/attempts/${attemptId}/result`, { state: result, replace: true });
      return;
    }
    setQuestion(data.question);
    setStartedAt(Date.now());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [childToken, attemptId, navigate]);

  useEffect(() => {
    loadNext().catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleRequestHint() {
    try {
      const res = await api.saveAnswer(childToken, attemptId, question.id, { requestHint: true });
      setHint(res.hint || 'Không có gợi ý cho câu này.');
      setHintsUsed((h) => h + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSubmitAnswer() {
    setBusy(true);
    setError('');
    try {
      const timeMs = Date.now() - startedAt;
      const res = await api.saveAnswer(childToken, attemptId, question.id, { answer: answerValue, timeMs, hintsUsed });
      if (res.feedback) {
        setFeedback(res.feedback);
      } else {
        await loadNext();
      }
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
      <div className="container" style={{ maxWidth: 760 }}>
        <div className="flex-between mb-8">
          <strong>Câu {progress.answered + 1}/{progress.total}</strong>
          <span className="badge">{DIFFICULTY[question.difficulty] || question.difficulty}</span>
        </div>
        <div className="progress-track mb-24">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>

        <div className="card">
          <h2 className="question">{question.prompt}</h2>
          <QuestionRenderer question={question} value={answerValue} onChange={setAnswerValue} feedback={feedback} />

          {hint && <div className="mt-16 notice hint"><Lightbulb size={20} aria-hidden="true" /> {hint}</div>}

          {feedback && (
            <div role="status" className={`mt-16 notice ${feedback.isCorrect ? 'good' : 'bad'}`}>
              {feedback.isCorrect ? <><Pic char="🎉" size={24} /> Chính xác!</> : `Chưa đúng. (${Math.round(feedback.earnedScore)}/${feedback.maxScore} điểm)`}
            </div>
          )}

          <div className="flex-between mt-24">
            <div>
              {question.hasHint && !feedback && (
                <button className="btn btn-ghost btn-sm" onClick={handleRequestHint}><Lightbulb size={18} aria-hidden="true" /> Xem gợi ý</button>
              )}
            </div>
            {feedback ? (
              <button className="btn btn-primary" onClick={loadNext}>Câu tiếp theo</button>
            ) : (
              <button className="btn btn-primary" disabled={busy || !answerValue} onClick={handleSubmitAnswer}>
                {busy ? 'Đang chấm...' : 'Nộp đáp án'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
