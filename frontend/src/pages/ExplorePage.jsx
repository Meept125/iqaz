import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Check, Volume2 } from 'lucide-react';
import ChildTopbar from '../components/ChildTopbar.jsx';
import PageHeader from '../components/PageHeader.jsx';
import BackButton from '../components/BackButton.jsx';
import Tile from '../components/Tile.jsx';
import Pic from '../components/Pic.jsx';
import { EXPLORE_TOPICS, speak } from '../data/exploreTopics.js';

const SUBTOPIC_TINTS = ['sky', 'yellow', 'mint', 'coral', 'peach'];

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
        <div className="container tone-blue" style={{ maxWidth: 720 }}>
          <BackButton onClick={() => setQuizFor(null)} />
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
      {!topic && (
        <PageHeader tone="blue" title="Nhìn, nghe và chọn nhé!" pics={['🦁', '🍎', '🚗']}>
          Khám phá thế giới xung quanh qua hình ảnh và âm thanh, dành cho các bé chưa biết đọc.
        </PageHeader>
      )}
      <div className="container">
        {!topic && (
          <div className="grid grid-3 tiles">
            {EXPLORE_TOPICS.map((t, i) => (
              <Tile
                key={t.id}
                index={i}
                title={t.name}
                note={`${t.subtopics.length} chủ đề nhỏ`}
                pic={t.icon}
                onClick={() => setTopicId(t.id)}
              />
            ))}
          </div>
        )}

        {topic && !subtopic && (
          <>
            <BackButton onClick={() => setTopicId(null)}>Tất cả chủ đề</BackButton>
            <div className="section-head">
              <h2><Pic char={topic.icon} size={52} /> {topic.name}</h2>
            </div>
            <div className="grid grid-3">
              {topic.subtopics.map((s, i) => (
                <div key={s.id} className={`card subtopic tint-${SUBTOPIC_TINTS[i % SUBTOPIC_TINTS.length]}`}>
                  <button type="button" className="subtopic-open" onClick={() => setSubtopicId(s.id)}>
                    <span className="subtopic-pics">
                      {s.words.slice(0, 3).map((w) => <Pic key={w.text} char={w.display} size={52} />)}
                    </span>
                    <span className="tile-title">{s.name}</span>
                    <span className="tile-note" style={{ display: 'block' }}>{s.words.length} từ mới</span>
                  </button>
                  <div className="subtopic-foot">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setQuizFor({ topic, subtopic: s })}>
                      Kiểm tra
                    </button>
                    {completed.has(s.id) && (
                      <span className="badge badge-success"><Check size={16} aria-hidden="true" /> Đã xong</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {topic && subtopic && (
          <>
            <BackButton onClick={() => setSubtopicId(null)}>{topic.name}</BackButton>
            <div className="section-head">
              <div>
                <h2>{subtopic.name}</h2>
                <span className="muted">Chạm vào hình để nghe đọc.</span>
              </div>
              <button className="btn btn-primary" onClick={() => setQuizFor({ topic, subtopic })}>Kiểm tra chủ đề này</button>
            </div>
            <div className="grid grid-3 words">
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
  return (
    <button type="button" className="word-card" onClick={() => speak(word.text)} aria-label={`Nghe đọc: ${word.text}`}>
      <Pic char={word.display} size={104} />
      <span className="word">{word.text} <Volume2 size={20} aria-hidden="true" /></span>
    </button>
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
      <div className="card text-center">
        <Pic char={score === questions.length ? '🏆' : '🎉'} size={112} />
        <h3 className="mt-16">Bé làm đúng {score}/{questions.length} câu!</h3>
        <p className="muted">Bé đã hoàn thành chủ đề {subtopic.name}.</p>
        <button className="btn btn-primary" onClick={onFinish}>Xong</button>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex-between mb-16">
        <strong>Câu {step + 1}/{questions.length}</strong>
        <button className="btn btn-outline btn-sm" onClick={() => speak(q.target.text)}><Volume2 size={18} aria-hidden="true" /> Nghe đọc</button>
      </div>
      <div className="quiz-pic"><Pic char={q.target.display} size={160} /></div>
      <div className="grid grid-options">
        {q.options.map((opt) => {
          const isPicked = picked === opt.text;
          const isCorrect = opt.text === q.target.text;
          const showResult = picked && (isPicked || isCorrect);
          return (
            <button
              key={opt.text}
              className={`btn ${showResult ? (isCorrect ? 'btn-success' : 'btn-danger') : 'btn-outline'}`}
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
