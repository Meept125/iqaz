import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { login, isGuest, startGuest } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const payload = identifier.includes('@') ? { email: identifier, password } : { phone: identifier, password };
      await login(payload);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function learnNow() {
    setError('');
    try {
      if (!isGuest) await startGuest();
      navigate('/home');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AuthLayout>
        <h1>Đăng nhập</h1>
        <p className="muted mt-0 mb-24">Học tiếp từ chỗ bé đang dừng.</p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label className="label">Email hoặc số điện thoại</label>
            <input className="input" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required />
          </div>
          <div className="field">
            <label className="label">Mật khẩu</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <div className="error-text">{error}</div>}
          <button className="btn btn-primary btn-block mt-16" disabled={busy} type="submit">
            {busy ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>
        <p className="text-center mt-16 muted">
          Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
        </p>
        <button type="button" className="btn btn-outline btn-block" onClick={learnNow}>Học ngay, không cần đăng nhập</button>
        <div className="card-sm card-note small mt-24">
          <strong>Tài khoản dùng thử</strong><br />
          Phụ huynh: parent@iqazkids.dev / Parent@123<br />
          Giáo viên: teacher@iqazkids.dev / Teacher@123
        </div>
    </AuthLayout>
  );
}
