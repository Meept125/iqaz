import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
      <div className="topbar">
        <div className="brand">🎈 IQAZ Kids</div>
        <div className="flex gap-12" style={{ alignItems: 'center' }}>
          <span className="muted">{user?.email}</span>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Đăng xuất</button>
        </div>
      </div>
      <div className="container">
        <h2>Chọn hồ sơ của bé</h2>
        <div className="grid grid-3 mb-24">
          {children.map((c) => (
            <div key={c.id} className="card-sm" style={{ border: '2px solid var(--border)', textAlign: 'center' }}>
              <div style={{ fontSize: 48 }}>{c.avatar || '🙂'}</div>
              <div style={{ fontWeight: 700, fontSize: 18 }}>{c.nickname}</div>
              <div className="muted mb-16">Lớp {c.grade ?? '-'} · Level {c.level}</div>
              <button className="btn btn-primary btn-block" onClick={() => handleSelect(c.id)}>Vào học</button>
            </div>
          ))}
          <button
            className="card-sm"
            style={{ border: '2px dashed var(--border)', cursor: 'pointer', minHeight: 140 }}
            onClick={() => setShowForm((s) => !s)}
          >
            + Thêm hồ sơ trẻ
          </button>
        </div>

        {showForm && (
          <div className="card" style={{ maxWidth: 420 }}>
            <h3 className="mt-0">Tạo hồ sơ trẻ mới</h3>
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
                <label className="label">Avatar</label>
                <div className="pill-list">
                  {AVATARS.map((a) => (
                    <button
                      type="button"
                      key={a}
                      className={`pill ${avatar === a ? 'selected' : ''}`}
                      onClick={() => setAvatar(a)}
                    >
                      {a}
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
