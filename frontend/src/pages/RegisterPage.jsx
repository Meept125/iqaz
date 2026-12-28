import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const ROLES = [
  { value: 'STUDENT', label: '🧒 Học sinh', hint: 'Tự học, tham gia lớp và làm bài tập được giao' },
  { value: 'TEACHER', label: '👩‍🏫 Thầy giáo', hint: 'Mở lớp, up đề và giao bài tập' },
  { value: 'PARENT', label: '👨‍👩‍👧 Phụ huynh', hint: 'Quản lý hồ sơ và theo dõi tiến độ của con' },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('STUDENT');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [grade, setGrade] = useState(1);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const payload = { email, password, role };
      if (role === 'STUDENT') {
        payload.nickname = nickname;
        payload.grade = Number(grade);
      }
      const u = await register(payload);
      if (u.role === 'STUDENT') navigate('/home', { replace: true });
      else if (u.role === 'TEACHER') navigate('/teacher', { replace: true });
      else navigate('/children', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="center-screen">
      <div className="card" style={{ maxWidth: 440, width: '100%' }}>
        <div className="flex" style={{ alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <img src="/logo-icon.png" alt="" style={{ height: 36 }} />
          <h1 style={{ margin: 0, color: 'var(--primary)' }}>Tạo tài khoản IQAZ Kids</h1>
        </div>

        <div className="field">
          <label className="label">Bạn là</label>
          <div className="grid grid-3" style={{ gap: 8 }}>
            {ROLES.map((r) => (
              <button
                type="button"
                key={r.value}
                className={`card-sm ${role === r.value ? '' : ''}`}
                style={{
                  border: role === r.value ? '2px solid var(--primary)' : '2px solid var(--border)',
                  background: role === r.value ? '#eef0fe' : 'white',
                  cursor: 'pointer',
                  textAlign: 'left',
                  padding: 12,
                }}
                onClick={() => setRole(r.value)}
              >
                <div style={{ fontWeight: 700 }}>{r.label}</div>
                <div className="muted" style={{ fontSize: 11, marginTop: 4 }}>{r.hint}</div>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label className="label">Email</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label className="label">Mật khẩu (tối thiểu 8 ký tự)</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
          </div>

          {role === 'STUDENT' && (
            <div className="grid grid-2">
              <div className="field">
                <label className="label">Biệt danh của bé</label>
                <input className="input" value={nickname} onChange={(e) => setNickname(e.target.value)} required />
              </div>
              <div className="field">
                <label className="label">Lớp (0 = chưa đi học)</label>
                <input className="input" type="number" min={0} max={12} value={grade} onChange={(e) => setGrade(e.target.value)} />
              </div>
            </div>
          )}

          {error && <div className="error-text">{error}</div>}
          <button className="btn btn-primary btn-block mt-16" disabled={busy} type="submit">
            {busy ? 'Đang tạo...' : 'Đăng ký'}
          </button>
        </form>
        <p className="text-center mt-16 muted">
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}
