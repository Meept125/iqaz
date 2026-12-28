import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import { Check, Clock, Lock, Play } from 'lucide-react';
import ChildTopbar from '../components/ChildTopbar.jsx';
import PageHeader from '../components/PageHeader.jsx';

const GRADES = [1, 2, 3, 4, 5];
const SUBJECTS = [
  { name: 'Toán', match: /toán/i, tint: 'sky', logo: '/subject-toan.png' },
  { name: 'Tiếng Việt', match: /tiếng việt/i, tint: 'coral', logo: '/subject-tieng-viet.png' },
  { name: 'Tiếng Anh', match: /tiếng anh/i, tint: 'mint', logo: '/subject-tieng-anh.png' },
];

const STATUS_ICON = { LOCKED: Lock, AVAILABLE: Play, IN_PROGRESS: Clock, COMPLETED: Check };
const STATUS_LABEL = { LOCKED: 'Đang khóa', AVAILABLE: 'Bắt đầu', IN_PROGRESS: 'Học tiếp', COMPLETED: 'Hoàn thành' };

export default function GradesPage() {
  const { childToken, child } = useAuth();
  const [worlds, setWorlds] = useState(null);
  const [error, setError] = useState('');
  const [grade, setGrade] = useState(GRADES.includes(child?.grade) ? child.grade : 1);
  const [subjectName, setSubjectName] = useState('Toán');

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
      <PageHeader tone="green" title="Chọn lớp, chọn môn, cùng tiến bộ" pics={['📚', '📐', '🎓']}>
        Mỗi đề có vài câu hỏi ngắn, làm xong biết điểm ngay.
      </PageHeader>
      <div className="container tone-green">
        {error && <div className="error-text">{error}</div>}

        <div className="picker">
          <div>
            <span className="label">Lớp của bé</span>
            <div className="picker-row">
              {GRADES.map((g) => (
                <button key={g} type="button" className="choice grade" aria-label={`Lớp ${g}`} aria-pressed={grade === g} onClick={() => setGrade(g)}>{g}</button>
              ))}
            </div>
          </div>
          <div>
            <span className="label">Môn học</span>
            <div className="picker-row">
              {SUBJECTS.map((s) => (
                <button key={s.name} type="button" className="choice subject" aria-pressed={subjectName === s.name} onClick={() => setSubjectName(s.name)}>
                  <img src={s.logo} alt="" /> {s.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {!worlds && !error && <p className="muted">Đang tải...</p>}

        {grade && subjectName && worlds && (
          <>
            <div className="section-head">
              <h2>{subjectName} lớp {grade}</h2>
              <span className="muted">{lessons.filter((l) => l.status === 'COMPLETED').length}/{lessons.length} bài đã hoàn thành</span>
            </div>
            {lessons.length === 0 && <p className="muted">Chưa có bài học nào cho lớp/môn này.</p>}
            <div className="grid grid-3">
              {lessons.map((lesson) => {
                const StatusIcon = STATUS_ICON[lesson.status];
                return (
                <div key={lesson.id} className={`thumb-card lesson-card ${lesson.status.toLowerCase()}`}>
                  <div
                    className={`thumb tint-${subjectMeta.tint}`}
                    style={
                      lesson.coverImageUrl
                        ? { backgroundImage: `url(${lesson.coverImageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                        : undefined
                    }
                  >
                    {!lesson.coverImageUrl && subjectMeta?.logo && <img src={subjectMeta.logo} alt="" className="thumb-logo" />}
                    <span className="lesson-status"><StatusIcon size={16} aria-hidden="true" /></span>
                  </div>
                  <div className="thumb-body">
                    <div className="thumb-title">{lesson.title}</div>
                    <div className="thumb-foot">
                      {lesson.bestScore != null ? (
                        <span className="score">{Math.round(lesson.bestScore)}%</span>
                      ) : <span />}
                      <Link
                        className={`btn btn-sm ${lesson.status === 'LOCKED' ? 'btn-ghost' : lesson.status === 'COMPLETED' ? 'btn-outline' : 'btn-success'}`}
                        to={lesson.status === 'LOCKED' ? '#' : `/lessons/${lesson.id}`}
                        onClick={(e) => lesson.status === 'LOCKED' && e.preventDefault()}
                      >
                        {lesson.status === 'COMPLETED' ? 'Làm lại' : STATUS_LABEL[lesson.status]}
                      </Link>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
