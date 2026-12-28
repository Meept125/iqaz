import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import ChildTopbar from '../components/ChildTopbar.jsx';

const GRADES = [1, 2, 3, 4, 5];
const SUBJECTS = [
  { name: 'Toán', match: /toán/i, gradient: 'linear-gradient(135deg, #6a5cf2, #9b8ffb)', logo: '/subject-toan.png' },
  { name: 'Tiếng Việt', match: /tiếng việt/i, gradient: 'linear-gradient(135deg, #ff8a75, #ffb199)', logo: '/subject-tieng-viet.png' },
  { name: 'Tiếng Anh', match: /tiếng anh/i, gradient: 'linear-gradient(135deg, #16a672, #5fd6a4)', logo: '/subject-tieng-anh.png' },
];

const STATUS_ICON = { LOCKED: '🔒', AVAILABLE: '▶️', IN_PROGRESS: '⏳', COMPLETED: '✅' };
const STATUS_LABEL = { LOCKED: 'Đang khóa', AVAILABLE: 'Bắt đầu', IN_PROGRESS: 'Đang học', COMPLETED: 'Hoàn thành' };

export default function GradesPage() {
  const { childToken, child } = useAuth();
  const [worlds, setWorlds] = useState(null);
  const [error, setError] = useState('');
  const [grade, setGrade] = useState('');
  const [subjectName, setSubjectName] = useState('');

  useEffect(() => {
    api.getWorlds(childToken).then((d) => setWorlds(d.worlds)).catch((err) => setError(err.message));
  }, [childToken]);

  const subjectMeta = SUBJECTS.find((s) => s.name === subjectName);

  const lessons = [];
  if (worlds && grade && subjectName) {
    for (const world of worlds) {
      for (const subject of world.subjects) {
        if (!subjectMeta?.match.test(subject.name)) continue;
        const g = Number(grade);
        if (subject.gradeFrom != null && g < subject.gradeFrom) continue;
        if (subject.gradeTo != null && g > subject.gradeTo) continue;
        for (const course of subject.courses) {
          for (const lesson of course.lessons) {
            lessons.push({ ...lesson, courseTitle: course.title });
          }
        }
      }
    }
  }

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <div className="container">
        <h1 style={{ fontSize: 28 }}>🎓 Chọn lớp, chọn môn, cùng tiến bộ</h1>
        {error && <div className="error-text">{error}</div>}

        <div className="card mb-24">
          <div className="grid grid-2">
            <div className="field">
              <label className="label">Chọn lớp của bé</label>
              <select className="input" value={grade} onChange={(e) => setGrade(e.target.value)}>
                <option value="">-- Chọn lớp --</option>
                {GRADES.map((g) => (
                  <option key={g} value={g}>Lớp {g}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="label">Chọn môn học</label>
              <select className="input" value={subjectName} onChange={(e) => setSubjectName(e.target.value)}>
                <option value="">-- Chọn môn --</option>
                {SUBJECTS.map((s) => (
                  <option key={s.name} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {!worlds && !error && <p className="muted">Đang tải...</p>}

        {grade && subjectName && worlds && (
          <>
            <h3>{subjectMeta?.logo && <img src={subjectMeta.logo} alt="" style={{ height: 28, verticalAlign: 'middle', marginRight: 8 }} />}
              {subjectName} · Lớp {grade}
            </h3>
            {lessons.length === 0 && <p className="muted">Chưa có bài học nào cho lớp/môn này.</p>}
            <div className="grid grid-3">
              {lessons.map((lesson) => (
                <div key={lesson.id} className={`thumb-card lesson-card ${lesson.status.toLowerCase()}`}>
                  <div
                    className="thumb"
                    style={
                      lesson.coverImageUrl
                        ? { backgroundImage: `url(${lesson.coverImageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                        : { background: subjectMeta.gradient }
                    }
                  >
                    {!lesson.coverImageUrl && subjectMeta?.logo && <img src={subjectMeta.logo} alt="" className="thumb-logo" />}
                    <span className="lesson-status">{STATUS_ICON[lesson.status]}</span>
                  </div>
                  <div className="thumb-body">
                    <div className="muted" style={{ fontSize: 12 }}>{lesson.courseTitle}</div>
                    <div style={{ fontWeight: 700 }}>{lesson.title}</div>
                    <div className="flex-between" style={{ alignItems: 'center' }}>
                      {lesson.bestScore != null ? (
                        <span className="badge" style={{ color: 'var(--success)' }}>✅ {Math.round(lesson.bestScore)}%</span>
                      ) : <span />}
                      <Link
                        className={`btn btn-sm ${lesson.status === 'LOCKED' ? 'btn-ghost' : 'btn-primary'}`}
                        to={lesson.status === 'LOCKED' ? '#' : `/lessons/${lesson.id}`}
                        onClick={(e) => lesson.status === 'LOCKED' && e.preventDefault()}
                      >
                        {STATUS_LABEL[lesson.status]}
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
