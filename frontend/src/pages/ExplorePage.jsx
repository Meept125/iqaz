import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import ChildTopbar from '../components/ChildTopbar.jsx';
import { EXPLORE_TOPICS, speak } from '../data/exploreTopics.js';

function completedKey(childId) {
  return `iqaz.explore.completed.${childId || 'anon'}`;
}
function loadCompleted(childId) {
  try {
    const raw = localStorage.getItem(completedKey(childId));
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}
function saveCompleted(childId, set) {
  try {
    localStorage.setItem(completedKey(childId), JSON.stringify([...set]));
  } catch {
    // localStorage có thể không khả dụng - bỏ qua, không chặn tính năng chính.
  }
}

export default function ExplorePage() {
  const { child } = useAuth();
  const [topicId, setTopicId] = useState(null);
  const [subtopicId, setSubtopicId] = useState(null);
  const [quizFor, setQuizFor] = useState(null); // { topic, subtopic }
  const [completed, setCompleted] = useState(() => loadCompleted(child?.id));

  const topic = EXPLORE_TOPICS.find((t) => t.id === topicId) || null;
  const subtopic = topic?.subtopics.find((s) => s.id === subtopicId) || null;

  function markCompleted(subId) {
    setCompleted((prev) => {
      const next = new Set(prev);
      next.add(subId);
      saveCompleted(child?.id, next);
      return next;
    });
  }

  if (quizFor) {
    return (
      <div className="app-shell">
        <ChildTopbar child={child} />
        <div className="container" style={{ maxWidth: 640 }}>
          <button className="btn btn-ghost btn-sm mb-16" onClick={() => setQuizFor(null)}>← Quay lại</button>
          <SubtopicQuiz
            subtopic={quizFor.subtopic}
            onFinish={() => {
              markCompleted(quizFor.subtopic.id);
              setQuizFor(null);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <div className="container">
        <h1 style={{ fontSize: 28 }}>👀 Nhìn, nghe và chọn nhé!</h1>
        <p className="muted mb-24">Khám phá thế giới xung quanh qua hình ảnh và âm thanh - dành cho các bé chưa biết đọc.</p>

        {!topic && (
          <div className="grid grid-3">
            {EXPLORE_TOPICS.map((t) => (
              <button
                key={t.id}
                className="thumb-card"
                style={{ textAlign: 'left', cursor: 'pointer', padding: 0 }}
                onClick={() => setTopicId(t.id)}
              >
                <div className="thumb" style={{ background: t.gradient }}>
                  <span className="thumb-icon">{t.icon}</span>
                </div>
                <div className="thumb-body">
                  <div style={{ fontWeight: 700, fontSize: 17 }}>{t.name}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{t.subtopics.length} chủ đề nhỏ</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {topic && !subtopic && (
          <>
            <button className="btn btn-ghost btn-sm mb-16" onClick={() => setTopicId(null)}>← Tất cả chủ đề</button>
            <h2 className="mt-0">{topic.icon} {topic.name}</h2>
            <div className="grid grid-3">
              {topic.subtopics.map((s) => {
                const done = completed.has(s.id);
                return (
                  <div key={s.id} className="card-sm" style={{ border: '2px solid var(--border)' }}>
                    <button
                      onClick={() => setSubtopicId(s.id)}
                      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', width: '100%', textAlign: 'left' }}
                    >
                      <div className="flex-between">
                        <div style={{ fontWeight: 700 }}>{s.name}</div>
                        {done && <span title="Đã kiểm tra">✅</span>}
                      </div>
                      <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>{s.words.length} từ mới</div>
                    </button>
                    <button className="btn btn-outline btn-sm mt-8" onClick={() => setQuizFor({ topic, subtopic: s })}>
                      📝 Kiểm tra
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {topic && subtopic && (
          <>
            <button className="btn btn-ghost btn-sm mb-16" onClick={() => setSubtopicId(null)}>← {topic.name}</button>
            <div className="flex-between mb-16">
              <h2 className="mt-0" style={{ marginBottom: 0 }}>{subtopic.name}</h2>
              <button className="btn btn-primary btn-sm" onClick={() => setQuizFor({ topic, subtopic })}>📝 Kiểm tra chủ đề này</button>
            </div>
            <div className="grid grid-3">
              {subtopic.words.map((w) => (
                <VocabCard key={w.text} word={w} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function VocabCard({ word }) {
  const isEmoji = /\p{Extended_Pictographic}/u.test(word.display);
  return (
    <div className="card-sm" style={{ border: '2px solid var(--border)', textAlign: 'center' }}>
      <div style={{ fontSize: isEmoji ? 56 : 44, fontWeight: isEmoji ? 400 : 800, color: isEmoji ? undefined : 'var(--primary)', lineHeight: 1 }}>
        {word.display}
      </div>
      <div style={{ fontWeight: 700, fontSize: 18, marginTop: 8 }}>{word.text}</div>
      <button className="btn btn-ghost btn-sm mt-8" onClick={() => speak(word.text)}>🔊 Nghe</button>
    </div>
  );
}

function buildQuestions(subtopic) {
  const words = subtopic.words;
  const n = Math.min(5, words.length);
  const shuffledWords = [...words].sort(() => Math.random() - 0.5).slice(0, n);
  return shuffledWords.map((target) => {
    const distractorPool = words.filter((w) => w.text !== target.text);
    const distractors = distractorPool.sort(() => Math.random() - 0.5).slice(0, Math.min(2, distractorPool.length));
    const options = [target, ...distractors].sort(() => Math.random() - 0.5);
    return { target, options };
  });
}

function SubtopicQuiz({ subtopic, onFinish }) {
  const [questions] = useState(() => buildQuestions(subtopic));
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState(null);

  const q = questions[step];
  const done = step >= questions.length;

  function pick(opt) {
    if (picked) return;
    setPicked(opt.text);
    if (opt.text === q.target.text) setScore((s) => s + 1);
    setTimeout(() => {
      setPicked(null);
      setStep((s) => s + 1);
    }, 700);
  }

  if (done) {
    return (
      <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48 }}>{score === questions.length ? '🏆' : '🎉'}</div>
        <h3>Bé làm đúng {score}/{questions.length} câu!</h3>
        <p className="muted">Chủ đề "{subtopic.name}" đã được đánh dấu hoàn thành.</p>
        <button className="btn btn-primary" onClick={onFinish}>Xong</button>
      </div>
    );
  }

  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <div className="muted mb-8">Câu {step + 1}/{questions.length}</div>
      <div style={{ fontSize: 72, marginBottom: 8 }}>{q.target.display}</div>
      <button className="btn btn-ghost btn-sm mb-16" onClick={() => speak(q.target.text)}>🔊 Nghe lại</button>
      <div className="grid grid-3">
        {q.options.map((opt) => {
          const isPicked = picked === opt.text;
          const isCorrect = opt.text === q.target.text;
          const showResult = picked && (isPicked || isCorrect);
          return (
            <button
              key={opt.text}
              className={`btn btn-sm ${showResult ? (isCorrect ? 'btn-success' : 'btn-danger') : 'btn-outline'}`}
              onClick={() => pick(opt)}
              disabled={!!picked}
            >
              {opt.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
