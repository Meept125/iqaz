import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import Pic from '../components/Pic.jsx';
import StaffTopbar from '../components/StaffTopbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

const AVATARS = ['🦊', '🐼', '🐰', '🐯', '🐸', '🦁', '🐨', '🐵'];

export default function ChildSelectPage() {
  const { userToken, user, selectChild, logout } = useAuth();
  const navigate = useNavigate();
  const [children, setChildren] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [nickname, setNickname] = useState('');
  const [grade, setGrade] = useState(1);
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    const { children: list } = await api.listChildren(userToken);
    setChildren(list);
    setShowForm(list.length === 0);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.createChild(userToken, { nickname, grade: Number(grade), avatar });
      setNickname('');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSelect(childId) {
    await selectChild(childId);
    navigate('/home');
  }

  return (
    <div className="app-shell">
      <StaffTopbar home="/children" role="Phụ huynh" email={user?.email} onLogout={logout}>
        <Link to="/parent" className="nav-item tone-blue">Báo cáo học tập</Link>
        <Link to="/children" className="nav-item tone-blue active">Hồ sơ của bé</Link>
      </StaffTopbar>
      <div className="container" style={{ maxWidth: 960 }}>
        <h1 className="mb-24">Hôm nay ai học?</h1>
        <div className="grid grid-3 mb-24">
          {children.map((c) => (
            <div key={c.id} className="card text-center">
              <span className="avatar lg"><Pic char={c.avatar} size={80} /></span>
              <h2 className="mt-16" style={{ marginBottom: 2 }}>{c.nickname}</h2>
              <div className="muted mb-16">Lớp {c.grade ?? '-'}, cấp {c.level}</div>
              <button className="btn btn-primary btn-block" onClick={() => handleSelect(c.id)}>Vào học</button>
            </div>
          ))}
          <button
            className="card-sm"
            style={{ border: '2px dashed #b9d3ee', borderRadius: 20, cursor: 'pointer', minHeight: 160, fontSize: 16, fontWeight: 600, color: 'var(--primary-dark)' }}
            onClick={() => setShowForm((s) => !s)}
          >
            <Plus size={28} aria-hidden="true" style={{ display: 'block', margin: '0 auto 6px' }} />
            Thêm hồ sơ của bé
          </button>
        </div>

        {showForm && (
          <div className="card" style={{ maxWidth: 420 }}>
            <h3 className="mt-0">Tạo hồ sơ mới</h3>
            <form onSubmit={handleCreate}>
              <div className="field">
                <label className="label">Biệt danh</label>
                <input className="input" value={nickname} onChange={(e) => setNickname(e.target.value)} required />
              </div>
              <div className="field">
                <label className="label">Lớp (0 = chưa đi học)</label>
                <input className="input" type="number" min={0} max={5} value={grade} onChange={(e) => setGrade(e.target.value)} />
              </div>
              <div className="field">
                <label className="label">Hình đại diện</label>
                <div className="pill-list">
                  {AVATARS.map((a) => (
                    <button
                      type="button"
                      key={a}
                      className={`pill ${avatar === a ? 'selected' : ''}`}
                      aria-label={`Hình ${a}`}
                      aria-pressed={avatar === a}
                      onClick={() => setAvatar(a)}
                    >
                      <Pic char={a} size={36} />
                    </button>
                  ))}
                </div>
              </div>
              {error && <div className="error-text">{error}</div>}
              <button className="btn btn-primary mt-16" disabled={busy} type="submit">
                {busy ? 'Đang tạo...' : 'Tạo hồ sơ'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
