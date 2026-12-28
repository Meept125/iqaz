import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

const QUESTION_TYPE_HELP = {
  MULTIPLE_CHOICE: {
    content: '{"options":[{"id":"a","text":"4"},{"id":"b","text":"5"}]}',
    answer: '{"correct_option_ids":["b"]}',
  },
  IMAGE_CHOICE: {
    content: '{"image_options":[{"id":"a","image_url":"https://...","text":"Mèo"},{"id":"b","image_url":"https://...","text":"Chó"}]}',
    answer: '{"correct_option_ids":["a"]}',
  },
  AUDIO_CHOICE: {
    content: '{"audio_url":null,"options":[{"id":"a","text":"Bò"},{"id":"b","text":"Vịt"}]}',
    answer: '{"correct_option_ids":["b"]}',
  },
  FILL_BLANK: {
    content: '{"blanks":[{"id":"b1"}]}',
    answer: '{"accepted_answers":[["8"]],"case_sensitive":false}',
  },
  MATCHING: {
    content: '{"left_items":[{"id":"l1","text":"Dog"}],"right_items":[{"id":"r1","text":"Con chó"}]}',
    answer: '{"pairs":[{"left_id":"l1","right_id":"r1"}]}',
  },
  ORDERING: {
    content: '{"items":[{"id":"i1","text":"1"},{"id":"i2","text":"2"}]}',
    answer: '{"ordered_item_ids":["i1","i2"]}',
  },
  WORD_SCRAMBLE: {
    content: '{"letters":["C","Á"],"hint":"Sống dưới nước"}',
    answer: '{"normalized_word":"cá"}',
  },
};

export default function AdminContentPage() {
  const { userToken, user, logout } = useAuth();

  const [worlds, setWorlds] = useState([]);
  const [worldId, setWorldId] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState('');
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState('');
  const [lessons, setLessons] = useState([]);
  const [lessonId, setLessonId] = useState('');
  const [exercises, setExercises] = useState([]);
  const [exerciseId, setExerciseId] = useState('');
  const [questions, setQuestions] = useState([]);
  const [skills, setSkills] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const notify = (msg) => { setMessage(msg); setError(''); setTimeout(() => setMessage(''), 4000); };
  const fail = (err) => { setError(err.message || String(err)); };

  useEffect(() => { refreshWorlds(); refreshSkills(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (worldId) refreshSubjects(worldId); else setSubjects([]); setSubjectId(''); }, [worldId]); // eslint-disable-line
  useEffect(() => { if (subjectId) refreshCourses(subjectId); else setCourses([]); setCourseId(''); }, [subjectId]); // eslint-disable-line
  useEffect(() => { if (courseId) refreshLessons(courseId); else setLessons([]); setLessonId(''); }, [courseId]); // eslint-disable-line
  useEffect(() => { if (lessonId) refreshExercises(lessonId); else setExercises([]); setExerciseId(''); }, [lessonId]); // eslint-disable-line
  useEffect(() => { if (exerciseId) refreshQuestions(exerciseId); else setQuestions([]); }, [exerciseId]); // eslint-disable-line

  const refreshWorlds = () => api.admin.listWorlds(userToken).then((d) => setWorlds(d.worlds)).catch(fail);
  const refreshSkills = () => api.admin.listSkills(userToken).then((d) => setSkills(d.skills)).catch(fail);
  const refreshSubjects = (wid) => api.admin.listSubjects(userToken, wid).then((d) => setSubjects(d.subjects)).catch(fail);
  const refreshCourses = (sid) => api.admin.listCourses(userToken, sid).then((d) => setCourses(d.courses)).catch(fail);
  const refreshLessons = (cid) => api.admin.listLessons(userToken, cid).then((d) => setLessons(d.lessons)).catch(fail);
  const refreshExercises = (lid) => api.admin.listExercises(userToken, lid).then((d) => setExercises(d.exercises)).catch(fail);
  const refreshQuestions = (eid) => api.admin.listQuestions(userToken, { exerciseId: eid }).then((d) => setQuestions(d.questions)).catch(fail);

  return (
    <div className="app-shell">
      <div className="topbar">
        <Link to="/admin" className="brand">🛠 IQAZ Kids · CMS</Link>
        <div className="flex gap-12" style={{ alignItems: 'center' }}>
          <span className="muted">{user?.email}</span>
          <Link to="/admin" className="btn btn-outline btn-sm">Dashboard</Link>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Đăng xuất</button>
        </div>
      </div>
      <div className="container">
        {message && <div className="badge mb-16">{message}</div>}
        {error && <div className="error-text mb-16">{error}</div>}

        <div className="grid grid-2 mb-24">
          <WorldPanel token={userToken} worlds={worlds} worldId={worldId} setWorldId={setWorldId} onCreated={() => { refreshWorlds(); notify('Đã tạo World'); }} onError={fail} />
          <SubjectPanel token={userToken} worldId={worldId} subjects={subjects} subjectId={subjectId} setSubjectId={setSubjectId} onCreated={() => { refreshSubjects(worldId); notify('Đã tạo Subject'); }} onError={fail} />
          <CoursePanel token={userToken} subjectId={subjectId} courses={courses} courseId={courseId} setCourseId={setCourseId} onCreated={() => { refreshCourses(subjectId); notify('Đã tạo Course'); }} onError={fail} />
          <LessonPanel
            token={userToken}
            courseId={courseId}
            lessons={lessons}
            lessonId={lessonId}
            setLessonId={setLessonId}
            onCreated={() => { refreshLessons(courseId); notify('Đã tạo Lesson'); }}
            onChanged={() => { refreshLessons(courseId); }}
            onError={fail}
            notify={notify}
          />
        </div>

        <div className="grid grid-2 mb-24">
          <ExercisePanel token={userToken} lessonId={lessonId} exercises={exercises} exerciseId={exerciseId} setExerciseId={setExerciseId} onCreated={() => { refreshExercises(lessonId); notify('Đã tạo Exercise'); }} onError={fail} />
          <SkillPanel token={userToken} skills={skills} onCreated={() => { refreshSkills(); notify('Đã tạo Skill'); }} onError={fail} />
        </div>

        <QuestionPanel
          token={userToken}
          exerciseId={exerciseId}
          questions={questions}
          skills={skills}
          onCreated={() => { refreshQuestions(exerciseId); notify('Đã tạo câu hỏi'); }}
          onChanged={() => refreshQuestions(exerciseId)}
          onError={fail}
          notify={notify}
        />
      </div>
    </div>
  );
}

function Select({ value, onChange, options, placeholder }) {
  return (
    <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.id} value={o.id}>{o.name || o.title || o.nickname}</option>
      ))}
    </select>
  );
}

function WorldPanel({ token, worlds, worldId, setWorldId, onCreated, onError }) {
  const [name, setName] = useState('');
  async function create(e) {
    e.preventDefault();
    try { await api.admin.createWorld(token, { name }); setName(''); onCreated(); } catch (err) { onError(err); }
  }
  return (
    <div className="card-sm" style={{ border: '2px solid var(--border)' }}>
      <h4 className="mt-0">1. World</h4>
      <Select value={worldId} onChange={setWorldId} options={worlds} placeholder="-- Chọn World --" />
      <form onSubmit={create} className="flex gap-8 mt-8">
        <input className="input" placeholder="Tên world mới" value={name} onChange={(e) => setName(e.target.value)} required />
        <button className="btn btn-primary btn-sm" type="submit">+ Tạo</button>
      </form>
    </div>
  );
}

function SubjectPanel({ token, worldId, subjects, subjectId, setSubjectId, onCreated, onError }) {
  const [name, setName] = useState('');
  async function create(e) {
    e.preventDefault();
    if (!worldId) return onError(new Error('Chọn World trước'));
    try { await api.admin.createSubject(token, { worldId, name }); setName(''); onCreated(); } catch (err) { onError(err); }
  }
  return (
    <div className="card-sm" style={{ border: '2px solid var(--border)' }}>
      <h4 className="mt-0">2. Subject</h4>
      <Select value={subjectId} onChange={setSubjectId} options={subjects} placeholder="-- Chọn Subject --" />
      <form onSubmit={create} className="flex gap-8 mt-8">
        <input className="input" placeholder="Tên môn học mới" value={name} onChange={(e) => setName(e.target.value)} required />
        <button className="btn btn-primary btn-sm" type="submit">+ Tạo</button>
      </form>
    </div>
  );
}

function CoursePanel({ token, subjectId, courses, courseId, setCourseId, onCreated, onError }) {
  const [title, setTitle] = useState('');
  async function create(e) {
    e.preventDefault();
    if (!subjectId) return onError(new Error('Chọn Subject trước'));
    try { await api.admin.createCourse(token, { subjectId, title }); setTitle(''); onCreated(); } catch (err) { onError(err); }
  }
  return (
    <div className="card-sm" style={{ border: '2px solid var(--border)' }}>
      <h4 className="mt-0">3. Course</h4>
      <Select value={courseId} onChange={setCourseId} options={courses} placeholder="-- Chọn Course --" />
      <form onSubmit={create} className="flex gap-8 mt-8">
        <input className="input" placeholder="Tên course mới" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <button className="btn btn-primary btn-sm" type="submit">+ Tạo</button>
      </form>
    </div>
  );
}

function LessonPanel({ token, courseId, lessons, lessonId, setLessonId, onCreated, onChanged, onError, notify }) {
  const [title, setTitle] = useState('');
  const [errors, setErrors] = useState(null);
  const [uploading, setUploading] = useState(false);
  const lesson = lessons.find((l) => l.id === lessonId);

  async function create(e) {
    e.preventDefault();
    if (!courseId) return onError(new Error('Chọn Course trước'));
    try { await api.admin.createLesson(token, { courseId, title }); setTitle(''); onCreated(); } catch (err) { onError(err); }
  }
  async function validate() {
    try { const r = await api.admin.validateLesson(token, lessonId); setErrors(r.errors); } catch (err) { onError(err); }
  }
  async function publish() {
    try { await api.admin.publishLesson(token, lessonId); setErrors(null); onChanged(); notify('Đã publish lesson'); } catch (err) {
      setErrors(err.details || [err.message]);
    }
  }
  async function unpublish() {
    try { await api.admin.unpublishLesson(token, lessonId); onChanged(); notify('Đã unpublish lesson'); } catch (err) { onError(err); }
  }

  async function handleCoverImage(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !lessonId) return;
    setUploading(true);
    try {
      const { url } = await api.teacher.uploadImage(token, file);
      await api.admin.updateLesson(token, lessonId, { coverImageUrl: url });
      onChanged();
      notify('Đã cập nhật ảnh bìa lesson');
    } catch (err) {
      onError(err);
    } finally {
      setUploading(false);
    }
  }

  async function removeCoverImage() {
    if (!lessonId) return;
    try { await api.admin.updateLesson(token, lessonId, { coverImageUrl: null }); onChanged(); } catch (err) { onError(err); }
  }

  return (
    <div className="card-sm" style={{ border: '2px solid var(--border)' }}>
      <h4 className="mt-0">4. Lesson</h4>
      <Select value={lessonId} onChange={setLessonId} options={lessons} placeholder="-- Chọn Lesson --" />
      {lesson && (
        <div className="mt-8">
          <span className={`status-chip status-${lesson.status}`}>{lesson.status}</span>
          <div className="flex gap-8 mt-8">
            <button className="btn btn-outline btn-sm" onClick={validate}>Kiểm tra</button>
            <button className="btn btn-success btn-sm" onClick={publish}>Publish</button>
            <button className="btn btn-ghost btn-sm" onClick={unpublish}>Unpublish</button>
          </div>
          {errors && errors.length > 0 && (
            <ul className="error-text">{errors.map((e, i) => <li key={i}>{e}</li>)}</ul>
          )}
          {errors && errors.length === 0 && <div className="badge mt-8">Đủ điều kiện publish ✅</div>}

          <div className="mt-16">
            <label className="label">Ảnh bìa (hiện trên thẻ bài học ở trang chủ học sinh)</label>
            {lesson.cover_image_url && (
              <img
                src={lesson.cover_image_url}
                alt=""
                style={{ display: 'block', width: '100%', maxWidth: 260, height: 100, objectFit: 'cover', borderRadius: 12, marginBottom: 8 }}
              />
            )}
            <div className="flex gap-8">
              <label className="btn btn-outline btn-sm" style={{ cursor: uploading ? 'not-allowed' : 'pointer' }}>
                {uploading ? 'Đang tải...' : lesson.cover_image_url ? '🖼️ Đổi ảnh bìa' : '🖼️ Tải ảnh bìa'}
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleCoverImage} disabled={uploading} style={{ display: 'none' }} />
              </label>
              {lesson.cover_image_url && (
                <button className="btn btn-ghost btn-sm" onClick={removeCoverImage} disabled={uploading}>Bỏ ảnh</button>
              )}
            </div>
          </div>
        </div>
      )}
      <form onSubmit={create} className="flex gap-8 mt-16">
        <input className="input" placeholder="Tên lesson mới" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <button className="btn btn-primary btn-sm" type="submit">+ Tạo</button>
      </form>
    </div>
  );
}

function ExercisePanel({ token, lessonId, exercises, exerciseId, setExerciseId, onCreated, onError }) {
  const [title, setTitle] = useState('');
  async function create(e) {
    e.preventDefault();
    if (!lessonId) return onError(new Error('Chọn Lesson trước'));
    try { await api.admin.createExercise(token, { lessonId, title }); setTitle(''); onCreated(); } catch (err) { onError(err); }
  }
  return (
    <div className="card-sm" style={{ border: '2px solid var(--border)' }}>
      <h4 className="mt-0">5. Exercise</h4>
      <Select value={exerciseId} onChange={setExerciseId} options={exercises} placeholder="-- Chọn Exercise --" />
      <form onSubmit={create} className="flex gap-8 mt-8">
        <input className="input" placeholder="Tên exercise mới" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <button className="btn btn-primary btn-sm" type="submit">+ Tạo</button>
      </form>
    </div>
  );
}

function SkillPanel({ token, skills, onCreated, onError }) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  async function create(e) {
    e.preventDefault();
    try { await api.admin.createSkill(token, { code, name }); setCode(''); setName(''); onCreated(); } catch (err) { onError(err); }
  }
  return (
    <div className="card-sm" style={{ border: '2px solid var(--border)' }}>
      <h4 className="mt-0">Skills ({skills.length})</h4>
      <div style={{ maxHeight: 90, overflowY: 'auto', fontSize: 12 }} className="muted mb-8">
        {skills.map((s) => (
          <div key={s.id}>{s.code} — {s.name} <span style={{ fontFamily: 'monospace' }}>({s.id})</span></div>
        ))}
      </div>
      <form onSubmit={create} className="flex gap-8">
        <input className="input" placeholder="Mã (VD: MATH_MUL)" value={code} onChange={(e) => setCode(e.target.value)} required />
        <input className="input" placeholder="Tên kỹ năng" value={name} onChange={(e) => setName(e.target.value)} required />
        <button className="btn btn-primary btn-sm" type="submit">+</button>
      </form>
    </div>
  );
}

function QuestionPanel({ token, exerciseId, questions, skills, onCreated, onChanged, onError, notify }) {
  const [type, setType] = useState('MULTIPLE_CHOICE');
  const [prompt, setPrompt] = useState('');
  const [contentText, setContentText] = useState(QUESTION_TYPE_HELP.MULTIPLE_CHOICE.content);
  const [answerText, setAnswerText] = useState(QUESTION_TYPE_HELP.MULTIPLE_CHOICE.answer);
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [maxScore, setMaxScore] = useState(1);
  const [hintText, setHintText] = useState('');
  const [skillIdsText, setSkillIdsText] = useState('');

  function onTypeChange(t) {
    setType(t);
    setContentText(QUESTION_TYPE_HELP[t].content);
    setAnswerText(QUESTION_TYPE_HELP[t].answer);
  }

  async function create(e) {
    e.preventDefault();
    if (!exerciseId) return onError(new Error('Chọn Exercise trước'));
    try {
      const content = JSON.parse(contentText);
      const answer = JSON.parse(answerText);
      const skillIds = skillIdsText.split(',').map((s) => s.trim()).filter(Boolean);
      await api.admin.createQuestion(token, { exerciseId, type, prompt, content, answer, difficulty, maxScore: Number(maxScore), hintText: hintText || undefined, skillIds });
      setPrompt(''); setHintText(''); setSkillIdsText('');
      onCreated();
    } catch (err) {
      onError(err.details ? new Error(`${err.message}: ${err.details.join('; ')}`) : err);
    }
  }

  async function publish(id) {
    try { await api.admin.publishQuestion(token, id); onChanged(); notify('Đã publish câu hỏi'); } catch (err) { onError(err); }
  }
  async function remove(id) {
    try { await api.admin.deleteQuestion(token, id); onChanged(); notify('Đã xóa/lưu trữ câu hỏi'); } catch (err) { onError(err); }
  }

  return (
    <div className="card">
      <h3 className="mt-0">6. Câu hỏi {exerciseId ? '' : '(chọn Exercise trước)'}</h3>

      <div style={{ overflowX: 'auto' }} className="mb-24">
        <table className="admin-table">
          <thead><tr><th>Prompt</th><th>Loại</th><th>Trạng thái</th><th></th></tr></thead>
          <tbody>
            {questions.map((q) => (
              <tr key={q.id}>
                <td>{q.prompt}</td>
                <td>{q.type}</td>
                <td><span className={`status-chip status-${q.status}`}>{q.status}</span></td>
                <td className="flex gap-8">
                  {q.status !== 'PUBLISHED' && <button className="btn btn-success btn-sm" onClick={() => publish(q.id)}>Publish</button>}
                  <button className="btn btn-danger btn-sm" onClick={() => remove(q.id)}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form onSubmit={create}>
        <div className="grid grid-2">
          <div className="field">
            <label className="label">Loại câu hỏi</label>
            <select className="input" value={type} onChange={(e) => onTypeChange(e.target.value)}>
              {Object.keys(QUESTION_TYPE_HELP).map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="label">Độ khó</label>
            <select className="input" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="EASY">EASY</option><option value="MEDIUM">MEDIUM</option><option value="HARD">HARD</option>
            </select>
          </div>
        </div>
        <div className="field">
          <label className="label">Đề bài (prompt)</label>
          <input className="input" value={prompt} onChange={(e) => setPrompt(e.target.value)} required />
        </div>
        <div className="grid grid-2">
          <div className="field">
            <label className="label">content_json</label>
            <textarea className="input" rows={4} style={{ fontFamily: 'monospace', fontSize: 12 }} value={contentText} onChange={(e) => setContentText(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">answer_json (chỉ admin thấy)</label>
            <textarea className="input" rows={4} style={{ fontFamily: 'monospace', fontSize: 12 }} value={answerText} onChange={(e) => setAnswerText(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-2">
          <div className="field">
            <label className="label">Điểm tối đa</label>
            <input className="input" type="number" min={1} value={maxScore} onChange={(e) => setMaxScore(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Gợi ý (hint) - tùy chọn</label>
            <input className="input" value={hintText} onChange={(e) => setHintText(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label className="label">Skill IDs (phân cách bởi dấu phẩy - xem panel Skills)</label>
          <input className="input" value={skillIdsText} onChange={(e) => setSkillIdsText(e.target.value)} />
        </div>
        <button className="btn btn-primary" type="submit">+ Tạo câu hỏi (trạng thái DRAFT)</button>
      </form>
    </div>
  );
}
