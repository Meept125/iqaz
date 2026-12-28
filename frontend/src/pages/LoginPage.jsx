import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { login } = useAuth();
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

  return (
    <div className="center-screen">
      <div className="card" style={{ maxWidth: 400, width: '100%' }}>
        <div className="text-center mb-16">
          <img src="/logo-icon-wordmark.png" alt="IQAZ Kids" style={{ height: 84, maxWidth: '100%' }} />
        </div>
        <p className="muted mb-16">Đăng nhập để tiếp tục hành trình học tập.</p>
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
        <div className="mt-16 muted" style={{ fontSize: 12 }}>
          Demo: parent@iqazkids.dev / Parent@123 · admin@iqazkids.dev / Admin@123
        </div>
      </div>
    </div>
  );
}
