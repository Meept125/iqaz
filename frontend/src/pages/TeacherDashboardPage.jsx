import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import TeacherTopbar from '../components/TeacherTopbar.jsx';
import { parseDeExcelFile } from '../utils/excelImport.js';

// FR: Thầy giáo mở lớp cho học sinh tham gia, và up "đề" để giao bài tập.
export default function TeacherDashboardPage() {
  const { userToken } = useAuth();
  const location = useLocation();
  const [classes, setClasses] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const notify = (msg) => { setMessage(msg); setError(''); setTimeout(() => setMessage(''), 4000); };
  const fail = (err) => setError(err.message || String(err));

  const refreshClasses = () => api.teacher.listClasses(userToken).then((d) => setClasses(d.classes)).catch(fail);
  const refreshExercises = () => api.teacher.listExercises(userToken).then((d) => setExercises(d.exercises)).catch(fail);

  useEffect(() => { refreshClasses(); refreshExercises(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Mục trên thanh menu ("Lớp học của tôi" / "Đề của tôi") quyết định chỉ hiện đúng khối đó.
  const activeTab = location.hash === '#de-cua-toi' ? 'de-cua-toi' : 'lop-hoc-cua-toi';

  return (
    <div className="app-shell">
      <TeacherTopbar activeTab={activeTab} />
      <div className="container">
        <div className="page-banner mb-24">
          <img src="/banner-hero.jpg" alt="IQAZ Kids - Phát triển tư duy" />
        </div>

        {message && <div className="badge mb-16">{message}</div>}
        {error && <div className="error-text mb-16">{error}</div>}

        {activeTab === 'lop-hoc-cua-toi' ? (
          <ClassesPanel classes={classes} token={userToken} onCreated={() => { refreshClasses(); notify('Đã mở lớp học'); }} onError={fail} />
        ) : (
          <ExercisesPanel exercises={exercises} token={userToken} onCreated={(msg) => { refreshExercises(); notify(msg || 'Đã tạo đề'); }} onError={fail} />
        )}
      </div>
    </div>
  );
}

function ClassesPanel({ classes, token, onCreated, onError }) {
  const [name, setName] = useState('');
  const [grade, setGrade] = useState(1);
  const [showForm, setShowForm] = useState(classes.length === 0);

  async function create(e) {
    e.preventDefault();
    try {
      await api.teacher.createClass(token, { name, grade: Number(grade) });
      setName('');
      onCreated();
    } catch (err) {
      onError(err);
    }
  }

  return (
    <div className="card">
      <div className="flex-between">
        <h3 className="mt-0">🏫 Lớp học của tôi</h3>
        <button className="btn btn-outline btn-sm" onClick={() => setShowForm((s) => !s)}>+ Mở lớp mới</button>
      </div>

      {classes.length === 0 && <p className="muted">Chưa có lớp nào. Mở một lớp để học sinh tham gia bằng mã lớp.</p>}
      <div className="flex-col gap-8">
        {classes.map((c) => (
          <Link key={c.id} to={`/teacher/classes/${c.id}`} className="card-sm" style={{ border: '2px solid var(--border)', display: 'block' }}>
            <div className="flex-between">
              <div style={{ fontWeight: 700 }}>{c.name}</div>
              <span className="badge">Mã: {c.join_code}</span>
            </div>
            <div className="muted" style={{ fontSize: 13 }}>Lớp {c.grade ?? '-'} · {c.memberCount} học sinh</div>
          </Link>
        ))}
      </div>

      {showForm && (
        <form onSubmit={create} className="mt-16">
          <div className="grid grid-2">
            <div className="field">
              <label className="label">Tên lớp</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="field">
              <label className="label">Khối lớp</label>
              <input className="input" type="number" min={0} max={12} value={grade} onChange={(e) => setGrade(e.target.value)} />
            </div>
          </div>
          <button className="btn btn-primary btn-sm" type="submit">Mở lớp</button>
        </form>
      )}
    </div>
  );
}

function ExercisesPanel({ exercises, token, onCreated, onError }) {
  const [title, setTitle] = useState('');
  const [mode, setMode] = useState('PRACTICE');
  const [showForm, setShowForm] = useState(exercises.length === 0);
  const [uploading, setUploading] = useState(false);
  // Sau khi chọn file, chờ giáo viên xác nhận tên đề trước khi thực sự tạo (file Excel
  // không có sẵn tên đề; file JSON có thể tự có tên nhưng vẫn cho sửa lại).
  const [pending, setPending] = useState(null); // { fileName, questions, rowErrors, title, mode }

  async function create(e) {
    e.preventDefault();
    try {
      await api.teacher.createExercise(token, { title, mode });
      setTitle('');
      onCreated();
    } catch (err) {
      onError(err);
    }
  }

  // Đọc file (.xlsx theo mẫu docs/sample-de/mau-de-excel.xlsx, hoặc .json {title, mode, questions})
  // thành danh sách câu hỏi, rồi chờ xác nhận trước khi thực sự tạo đề.
  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const isExcel = /\.xlsx$/i.test(file.name);
    try {
      if (isExcel) {
        const { questions, rowErrors } = await parseDeExcelFile(file);
        if (questions.length === 0) throw new Error('Không đọc được câu hỏi nào hợp lệ từ file Excel này');
        setPending({ fileName: file.name, questions, rowErrors, title: file.name.replace(/\.xlsx$/i, ''), mode: 'PRACTICE' });
      } else {
        const text = await file.text();
        let de;
        try {
          de = JSON.parse(text);
        } catch {
          throw new Error('File cần là .xlsx (theo file mẫu) hoặc .json hợp lệ');
        }
        if (!Array.isArray(de.questions) || de.questions.length === 0) {
          throw new Error('File JSON cần có mảng "questions" (xem file mẫu trong docs/sample-de/)');
        }
        setPending({ fileName: file.name, questions: de.questions, rowErrors: [], title: de.title || file.name.replace(/\.json$/i, ''), mode: de.mode || 'PRACTICE' });
      }
    } catch (err) {
      onError(err);
    }
  }

  async function confirmUpload() {
    if (!pending.title.trim()) return onError(new Error('Vui lòng nhập tên đề'));
    setUploading(true);
    try {
      const created = await api.teacher.createExercise(token, { title: pending.title.trim(), mode: pending.mode });
      let added = 0;
      for (const q of pending.questions) {
        await api.teacher.addQuestion(token, created.exercise.id, q);
        added += 1;
      }
      setPending(null);
      onCreated(`Đã tải lên đề "${created.exercise.title}" với ${added} câu hỏi`);
    } catch (err) {
      onError(err.details ? new Error(`${err.message}: ${err.details.join('; ')}`) : err);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="card">
      <div className="flex-between">
        <h3 className="mt-0">📝 Đề của tôi</h3>
        <div className="flex gap-8">
          <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
            📤 Tải đề từ file
            <input type="file" accept=".xlsx,.json,application/json" onChange={handleFileSelect} style={{ display: 'none' }} />
          </label>
          <button className="btn btn-outline btn-sm" onClick={() => setShowForm((s) => !s)}>+ Up đề mới</button>
        </div>
      </div>

      {exercises.length === 0 && (
        <p className="muted">
          Chưa có đề nào. Tạo một đề rồi thêm câu hỏi để giao bài tập, hoặc bấm "Tải đề từ file" để
          nhập nhanh từ file Excel/JSON có sẵn nhiều câu hỏi.{' '}
          <a href="/mau-de-excel.xlsx" download>Tải file Excel mẫu</a>.
        </p>
      )}
      <div className="flex-col gap-8">
        {exercises.map((ex) => (
          <Link key={ex.id} to={`/teacher/exercises/${ex.id}`} className="card-sm" style={{ border: '2px solid var(--border)', display: 'block' }}>
            <div style={{ fontWeight: 700 }}>{ex.title}</div>
            <div className="muted" style={{ fontSize: 13 }}>{ex.mode}</div>
          </Link>
        ))}
      </div>

      {pending && (
        <div className="card-sm mt-16" style={{ border: '2px solid var(--primary)' }}>
          <div style={{ fontWeight: 700 }}>📄 {pending.fileName}</div>
          <p className="muted" style={{ fontSize: 13 }}>Đọc được {pending.questions.length} câu hỏi hợp lệ.</p>
          {pending.rowErrors.length > 0 && (
            <div className="error-text mb-8">
              {pending.rowErrors.length} dòng bị bỏ qua do lỗi:
              <ul style={{ margin: '4px 0 0 18px', padding: 0 }}>
                {pending.rowErrors.map((e, i) => <li key={i}>Dòng {e.row}: {e.message}</li>)}
              </ul>
            </div>
          )}
          <div className="grid grid-2">
            <div className="field">
              <label className="label">Tên đề</label>
              <input className="input" value={pending.title} onChange={(e) => setPending({ ...pending, title: e.target.value })} />
            </div>
            <div className="field">
              <label className="label">Chế độ</label>
              <select className="input" value={pending.mode} onChange={(e) => setPending({ ...pending, mode: e.target.value })}>
                <option value="PRACTICE">Luyện tập</option>
                <option value="TEST">Kiểm tra</option>
              </select>
            </div>
          </div>
          <div className="flex gap-8">
            <button className="btn btn-primary btn-sm" disabled={uploading} onClick={confirmUpload}>
              {uploading ? 'Đang tải...' : `Tải lên ${pending.questions.length} câu hỏi`}
            </button>
            <button className="btn btn-ghost btn-sm" disabled={uploading} onClick={() => setPending(null)}>Hủy</button>
          </div>
        </div>
      )}

      {showForm && (
        <form onSubmit={create} className="mt-16">
          <div className="field">
            <label className="label">Tên đề</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="field">
            <label className="label">Chế độ</label>
            <select className="input" value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="PRACTICE">Luyện tập</option>
              <option value="TEST">Kiểm tra</option>
            </select>
          </div>
          <button className="btn btn-primary btn-sm" type="submit">Tạo đề</button>
        </form>
      )}
    </div>
  );
}
