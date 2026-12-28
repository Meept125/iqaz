import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import Pic from '../components/Pic.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const ROLES = [
  { value: 'STUDENT', pic: '🎓', label: 'Học sinh', hint: 'Tự học, tham gia lớp và làm bài tập được giao' },
  { value: 'TEACHER', pic: '🏫', label: 'Giáo viên', hint: 'Mở lớp, tải đề lên và giao bài tập' },
  { value: 'PARENT', pic: '🏡', label: 'Phụ huynh', hint: 'Quản lý hồ sơ và theo dõi tiến độ của con' },
];

export default function RegisterPage() {
  const { register, isGuest } = useAuth();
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
    <AuthLayout>
        <h1>Tạo tài khoản</h1>
        {isGuest && role === 'STUDENT' && <p className="muted mt-0">Điểm và bài bé đã học trên máy này được giữ nguyên.</p>}
        <div className="field">
          <span className="label">Bạn là</span>
          <div className="flex-col gap-8">
            {ROLES.map((r) => (
              <button
                type="button"
                key={r.value}
                className="choice flex gap-12"
                style={{ alignItems: 'center' }}
                aria-pressed={role === r.value}
                onClick={() => setRole(r.value)}
              >
                <Pic char={r.pic} size={40} />
                <span><strong>{r.label}</strong><small>{r.hint}</small></span>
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
    </AuthLayout>
  );
}
