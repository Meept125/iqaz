import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import ChildTopbar from '../components/ChildTopbar.jsx';
import { QUIZ_QUESTIONS } from '../data/quizQuestions.js';

const GAMES = [
  { id: 'memory', name: 'Nối hình giống nhau', icon: '🧩', gradient: 'linear-gradient(135deg, #6a5cf2, #9b8ffb)', ready: true },
  { id: 'quiz', name: 'Đố vui nhanh', icon: '⏱️', gradient: 'linear-gradient(135deg, #ff8a75, #ffb199)', ready: true },
  { id: 'dragdrop', name: 'Kéo thả sắp xếp', icon: '🧲', gradient: 'linear-gradient(135deg, #16a672, #5fd6a4)', ready: true },
];

export default function GamesPage() {
  const { child } = useAuth();
  const [activeId, setActiveId] = useState(null);
  const active = GAMES.find((g) => g.id === activeId) || null;

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <div className="container">
        <h1 style={{ fontSize: 28 }}>🎮 Game vui</h1>
        <p className="muted mb-24">Chọn một tựa game để bắt đầu chơi.</p>

        <div className="grid grid-3 mb-24">
          {GAMES.map((g) => (
            <button
              key={g.id}
              className="thumb-card"
              style={{ textAlign: 'left', border: activeId === g.id ? '2px solid var(--primary)' : undefined, cursor: 'pointer', padding: 0, opacity: g.ready ? 1 : 0.85 }}
              onClick={() => setActiveId(g.id)}
            >
              <div className="thumb" style={{ background: g.gradient, position: 'relative' }}>
                <span className="thumb-icon">{g.icon}</span>
                {!g.ready && <span className="lesson-status" style={{ fontSize: 11, width: 'auto', padding: '2px 8px', borderRadius: 999 }}>Sắp ra mắt</span>}
              </div>
              <div className="thumb-body">
                <div style={{ fontWeight: 700, fontSize: 16 }}>{g.name}</div>
              </div>
            </button>
          ))}
        </div>

        {active && (
          <div className="card">
            <h3 className="mt-0">{active.icon} {active.name}</h3>
            {active.id === 'memory' && <MemoryMatch />}
            {active.id === 'quiz' && <TimedQuiz />}
            {active.id === 'dragdrop' && <DragSort />}
          </div>
        )}
      </div>
    </div>
  );
}

const EMOJI_SET = ['🐶', '🐱', '🐰', '🦁', '🐸', '🐼', '🦊', '🐵'];

function shuffledDeck() {
  const pairs = [...EMOJI_SET, ...EMOJI_SET];
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  return pairs.map((emoji, i) => ({ id: i, emoji, matched: false }));
}

function MemoryMatch() {
  const [deck, setDeck] = useState(() => shuffledDeck());
  const [flipped, setFlipped] = useState([]);
  const [moves, setMoves] = useState(0);
  const matchedCount = deck.filter((c) => c.matched).length;
  const won = matchedCount === deck.length;

  useEffect(() => {
    if (flipped.length !== 2) return;
    const [a, b] = flipped;
    setMoves((m) => m + 1);
    if (deck[a].emoji === deck[b].emoji) {
      setDeck((prev) => prev.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c)));
      setFlipped([]);
    } else {
      const t = setTimeout(() => setFlipped([]), 700);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flipped]);

  function flip(i) {
    if (flipped.length === 2 || flipped.includes(i) || deck[i].matched) return;
    setFlipped((prev) => [...prev, i]);
  }

  function reset() {
    setDeck(shuffledDeck());
    setFlipped([]);
    setMoves(0);
  }

  return (
    <div>
      <div className="flex-between mb-16">
        <span className="muted">Lượt lật: {moves}</span>
        <button className="btn btn-outline btn-sm" onClick={reset}>🔄 Chơi lại</button>
      </div>
      {won && (
        <div className="badge mb-16" style={{ fontSize: 15 }}>🏆 Bé đã thắng sau {moves} lượt lật! Chúc mừng!</div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, maxWidth: 420 }}>
        {deck.map((card, i) => {
          const shown = card.matched || flipped.includes(i);
          return (
            <button
              key={card.id}
              onClick={() => flip(i)}
              style={{
                aspectRatio: '1',
                fontSize: 30,
                borderRadius: 12,
                border: '2px solid var(--border)',
                background: shown ? 'var(--surface)' : 'var(--primary)',
                cursor: shown ? 'default' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: card.matched ? 0.5 : 1,
              }}
            >
              {shown ? card.emoji : ''}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function pickRandomQuestions(n) {
  const shuffled = [...QUIZ_QUESTIONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

const QUESTION_SECONDS = 10;
const QUESTIONS_PER_ROUND = 8;

function TimedQuiz() {
  const [questions, setQuestions] = useState(() => pickRandomQuestions(QUESTIONS_PER_ROUND));
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState(null); // null = chưa chọn, -1 = hết giờ, i = index đã chọn
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_SECONDS);

  const q = questions[step];
  const done = step >= questions.length;

  useEffect(() => {
    setSecondsLeft(QUESTION_SECONDS);
    setPicked(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    if (done || picked !== null) return;
    if (secondsLeft <= 0) {
      lockAnswer(null);
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, picked, done]);

  function lockAnswer(optIndex) {
    if (picked !== null || done) return;
    setPicked(optIndex === null ? -1 : optIndex);
    if (optIndex === q.answerIndex) setScore((s) => s + 1);
    setTimeout(() => setStep((s) => s + 1), 900);
  }

  function replay() {
    setQuestions(pickRandomQuestions(QUESTIONS_PER_ROUND));
    setStep(0);
    setScore(0);
    setPicked(null);
    setSecondsLeft(QUESTION_SECONDS);
  }

  if (done) {
    const emoji = score >= questions.length * 0.8 ? '🏆' : score >= questions.length * 0.5 ? '🎉' : '💪';
    return (
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48 }}>{emoji}</div>
        <h3>Bé trả lời đúng {score}/{questions.length} câu!</h3>
        <button className="btn btn-primary" onClick={replay}>🔄 Chơi lại</button>
      </div>
    );
  }

  const pct = Math.round((secondsLeft / QUESTION_SECONDS) * 100);

  return (
    <div>
      <div className="flex-between mb-8">
        <span className="muted">Câu {step + 1}/{questions.length} · Điểm: {score}</span>
        <span className="muted">⏱ {secondsLeft}s</span>
      </div>
      <div style={{ height: 6, background: 'var(--border)', borderRadius: 999, overflow: 'hidden', marginBottom: 16 }}>
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            background: secondsLeft <= 3 ? '#e5484d' : 'var(--primary)',
            transition: 'width 1s linear',
          }}
        />
      </div>
      <h3 className="mt-0">{q.q}</h3>
      <div className="grid grid-2" style={{ gap: 10 }}>
        {q.options.map((opt, i) => {
          const isPicked = picked === i;
          const isCorrect = i === q.answerIndex;
          const showResult = picked !== null && (isPicked || isCorrect);
          return (
            <button
              key={opt}
              className={`btn btn-sm ${showResult ? (isCorrect ? 'btn-success' : 'btn-danger') : 'btn-outline'}`}
              onClick={() => lockAnswer(i)}
              disabled={picked !== null}
              style={{ textAlign: 'left' }}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {picked === -1 && <p className="muted mt-16">⏰ Hết giờ! Đáp án đúng: {q.options[q.answerIndex]}</p>}
    </div>
  );
}

function shuffleArr(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateSortRound(roundIndex) {
  const count = 5;
  const nums = new Set();
  while (nums.size < count) nums.add(Math.floor(Math.random() * 90) + 10);
  const numbers = [...nums];
  const ascending = roundIndex % 2 === 0;
  const correct = [...numbers].sort((a, b) => (ascending ? a - b : b - a));
  let slots = shuffleArr(numbers);
  // tránh trường hợp xáo xong vẫn đúng thứ tự ngay từ đầu
  if (slots.every((v, i) => v === correct[i])) {
    slots = [slots[slots.length - 1], ...slots.slice(1, -1), slots[0]];
  }
  return { slots, correct, ascending };
}

const SORT_ROUNDS = 4;

function DragSort() {
  const [roundIndex, setRoundIndex] = useState(0);
  const [round, setRound] = useState(() => generateSortRound(0));
  const [slots, setSlots] = useState(() => round.slots);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [checkResult, setCheckResult] = useState(null);
  const [moves, setMoves] = useState(0);
  const [dragIdx, setDragIdx] = useState(null);
  const finished = roundIndex >= SORT_ROUNDS;

  function loadRound(idx) {
    const r = generateSortRound(idx);
    setRound(r);
    setSlots(r.slots);
    setSelectedIdx(null);
    setCheckResult(null);
  }

  function swap(i, j) {
    if (i === j) return;
    setSlots((prev) => {
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
    setMoves((m) => m + 1);
    setCheckResult(null);
  }

  function handleClickSlot(i) {
    if (selectedIdx === null) {
      setSelectedIdx(i);
    } else {
      swap(selectedIdx, i);
      setSelectedIdx(null);
    }
  }

  function handleDrop(i) {
    if (dragIdx === null) return;
    swap(dragIdx, i);
    setDragIdx(null);
  }

  function check() {
    const result = slots.map((v, i) => v === round.correct[i]);
    setCheckResult(result);
    if (result.every(Boolean)) {
      const next = roundIndex + 1;
      setTimeout(() => {
        setRoundIndex(next);
        if (next < SORT_ROUNDS) loadRound(next);
      }, 1100);
    }
  }

  function replay() {
    setRoundIndex(0);
    setMoves(0);
    loadRound(0);
  }

  if (finished) {
    return (
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48 }}>🏆</div>
        <h3>Bé đã hoàn thành cả {SORT_ROUNDS} vòng sắp xếp!</h3>
        <p className="muted">Tổng số lượt kéo thả: {moves}</p>
        <button className="btn btn-primary" onClick={replay}>🔄 Chơi lại</button>
      </div>
    );
  }

  const allCorrect = checkResult && checkResult.every(Boolean);

  return (
    <div>
      <div className="flex-between mb-8">
        <span className="muted">Vòng {roundIndex + 1}/{SORT_ROUNDS} · Lượt: {moves}</span>
        <button className="btn btn-outline btn-sm" onClick={() => loadRound(roundIndex)}>🔀 Xáo lại</button>
      </div>
      <h3 className="mt-0">Sắp xếp các số theo thứ tự {round.ascending ? 'từ bé đến lớn' : 'từ lớn đến bé'}</h3>
      <p className="muted" style={{ fontSize: 13 }}>Kéo thả (hoặc chạm 2 ô) để đổi chỗ hai số cho nhau.</p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
        {slots.map((val, i) => {
          const isSelected = selectedIdx === i;
          const status = checkResult ? (checkResult[i] ? 'correct' : 'wrong') : null;
          return (
            <div
              key={i}
              draggable
              onDragStart={() => setDragIdx(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(i)}
              onClick={() => handleClickSlot(i)}
              style={{
                width: 64,
                height: 64,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                fontWeight: 800,
                borderRadius: 12,
                cursor: 'grab',
                userSelect: 'none',
                border: isSelected
                  ? '3px solid var(--primary)'
                  : status === 'correct'
                    ? '3px solid #16a672'
                    : status === 'wrong'
                      ? '3px solid #e5484d'
                      : '2px solid var(--border)',
                background: status === 'correct' ? '#e6f7ef' : status === 'wrong' ? '#fdeaea' : 'var(--surface)',
              }}
            >
              {val}
            </div>
          );
        })}
      </div>
      <button className="btn btn-primary" onClick={check}>✅ Kiểm tra</button>
      {allCorrect && <span className="badge" style={{ marginLeft: 12 }}>🎉 Chính xác!</span>}
      {checkResult && !allCorrect && <span className="muted" style={{ marginLeft: 12 }}>Còn sai vài ô, thử lại nhé!</span>}
    </div>
  );
}
