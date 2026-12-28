import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import BackButton from '../components/BackButton.jsx';
import Pic from '../components/Pic.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import TeacherTopbar from '../components/TeacherTopbar.jsx';

// FR: mở lớp cho học sinh tham gia + giao bài tập (assignment) dựa trên một "đề" đã có câu hỏi.
export default function ClassDetailPage() {
  const { id: classId } = useParams();
  const { userToken } = useAuth();
  const [classes, setClasses] = useState([]);
  const [members, setMembers] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fail = (err) => setError(err.message || String(err));
  const notify = (msg) => { setMessage(msg); setError(''); setTimeout(() => setMessage(''), 4000); };

  const cls = classes.find((c) => c.id === classId);

  function refreshAll() {
    api.teacher.listClasses(userToken).then((d) => setClasses(d.classes)).catch(fail);
    api.teacher.listMembers(userToken, classId).then((d) => setMembers(d.members)).catch(fail);
    api.teacher.listClassAssignments(userToken, classId).then((d) => setAssignments(d.assignments)).catch(fail);
    api.teacher.listExercises(userToken).then((d) => setExercises(d.exercises)).catch(fail);
  }

  useEffect(refreshAll, [classId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="app-shell">
      <TeacherTopbar />
      <div className="container">
        <BackButton to="/teacher">Tất cả lớp học</BackButton>
        <div className="section-head">
          <h1 style={{ margin: 0, fontSize: 36 }}>{cls?.name || 'Lớp học'}</h1>
          {cls && <span className="badge">Mã tham gia <strong>{cls.join_code}</strong></span>}
        </div>
        {message && <div className="notice good mb-16" role="status">{message}</div>}
        {error && <div className="error-text mb-16">{error}</div>}

        <div className="grid grid-2 mb-24">
          <div className="card">
            <h3 className="mt-0">Học sinh trong lớp ({members.length})</h3>
            {members.length === 0 && <p className="muted">Chưa có học sinh nào. Chia sẻ mã <b>{cls?.join_code}</b> để học sinh tham gia.</p>}
            <div className="flex-col gap-8">
              {members.map((m) => (
                <div key={m.id} className="card-sm flex gap-12" style={{ alignItems: 'center', padding: 12 }}>
                  <span className="avatar"><Pic char={m.avatar} size={30} /></span>
                  <b>{m.nickname}</b> <span className="muted">Lớp {m.grade ?? '-'}</span>
                </div>
              ))}
            </div>
          </div>

          <CreateAssignmentPanel
            token={userToken}
            classId={classId}
            exercises={exercises}
            onCreated={() => { refreshAll(); notify('Đã giao bài tập'); }}
            onError={fail}
          />
        </div>

        <div className="card">
          <h3 className="mt-0">Bài tập đã giao</h3>
          {assignments.length === 0 && <p className="muted">Chưa giao bài tập nào cho lớp này.</p>}
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead><tr><th>Tên bài</th><th>Hạn nộp</th><th>Hoàn thành</th><th></th></tr></thead>
              <tbody>
                {assignments.map((a) => (
                  <tr key={a.id}>
                    <td>{a.title}</td>
                    <td>{a.due_at ? new Date(a.due_at).toLocaleDateString('vi-VN') : '—'}</td>
                    <td>{a.completedCount}/{a.memberCount}</td>
                    <td><Link className="btn btn-outline btn-sm" to={`/teacher/assignments/${a.id}/roster`}>Xem kết quả</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function CreateAssignmentPanel({ token, classId, exercises, onCreated, onError }) {
  const [exerciseId, setExerciseId] = useState('');
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [dueAt, setDueAt] = useState('');

  async function create(e) {
    e.preventDefault();
    if (!exerciseId) return onError(new Error('Chọn một đề trước'));
    try {
      await api.teacher.createAssignment(token, {
        classId,
        exerciseId,
        title,
        instructions: instructions || undefined,
        dueAt: dueAt ? new Date(dueAt).toISOString() : undefined,
      });
      setTitle('');
      setInstructions('');
      setDueAt('');
      onCreated();
    } catch (err) {
      onError(err.details ? new Error(`${err.message}: ${err.details.join('; ')}`) : err);
    }
  }

  return (
    <div className="card">
      <h3 className="mt-0">Giao bài tập mới</h3>
      {exercises.length === 0 ? (
        <p className="muted">
          Bạn chưa có đề nào có câu hỏi. Vào <Link to="/teacher">Đề của tôi</Link> để tạo đề và thêm câu hỏi trước.
        </p>
      ) : (
        <form onSubmit={create}>
          <div className="field">
            <label className="label">Chọn đề</label>
            <select className="input" value={exerciseId} onChange={(e) => setExerciseId(e.target.value)} required>
              <option value="">-- Chọn đề --</option>
              {exercises.map((ex) => <option key={ex.id} value={ex.id}>{ex.title}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="label">Tên bài tập</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="field">
            <label className="label">Hướng dẫn (tùy chọn)</label>
            <input className="input" value={instructions} onChange={(e) => setInstructions(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Hạn nộp (tùy chọn)</label>
            <input className="input" type="date" value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
          </div>
          <button className="btn btn-primary btn-sm" type="submit">Giao bài tập</button>
        </form>
      )}
    </div>
  );
}
