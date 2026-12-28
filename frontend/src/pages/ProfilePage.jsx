import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Pic from '../components/Pic.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import ChildTopbar from '../components/ChildTopbar.jsx';

const AVATARS = ['🦊', '🐼', '🐰', '🐯', '🐸', '🦁', '🐨', '🐵'];

export default function ProfilePage() {
  const { childToken, child, setChild, clearChild, logout, isGuest } = useAuth();
  const navigate = useNavigate();
  const [nickname, setNickname] = useState(child?.nickname || '');
  const [avatar, setAvatar] = useState(child?.avatar || AVATARS[0]);
  const [account, setAccount] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  useEffect(() => {
    api.getAccount(childToken, child.id).then((d) => setAccount(d.account)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function saveProfile(e) {
    e.preventDefault();
    setProfileErr('');
    setProfileMsg('');
    setSavingProfile(true);
    try {
      const { child: updated } = await api.updateChild(childToken, child.id, { nickname, avatar });
      setChild((prev) => ({ ...prev, ...updated }));
      setProfileMsg('Đã lưu hồ sơ!');
      setTimeout(() => setProfileMsg(''), 3000);
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setPwErr('');
    setPwMsg('');
    if (newPassword !== confirmPassword) {
      setPwErr('Mật khẩu mới nhập lại không khớp');
      return;
    }
    setPwBusy(true);
    try {
      await api.changePassword(childToken, child.id, { currentPassword, newPassword });
      setPwMsg('Đã đổi mật khẩu!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPwMsg(''), 3000);
    } catch (err) {
      setPwErr(err.message);
    } finally {
      setPwBusy(false);
    }
  }

  function switchProfile() {
    clearChild();
    navigate('/children');
  }

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <div className="container" style={{ maxWidth: 680 }}>
        <h1 className="mb-24">Hồ sơ của bé</h1>

        <form onSubmit={saveProfile} className="card mb-24">
          <h3 className="mt-0">Thông tin cơ bản</h3>
          <div className="text-center mb-16"><span className="avatar lg"><Pic char={avatar} size={80} /></span></div>
          <div className="field">
            <label className="label">Chọn hình đại diện</label>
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
          <div className="field">
            <label className="label">Biệt danh</label>
            <input className="input" value={nickname} onChange={(e) => setNickname(e.target.value)} required />
          </div>
          {!isGuest && (<>
          <div className="field">
            <label className="label">Email</label>
            <input className="input" value={account?.email || 'Chưa có'} disabled />
          </div>
          <div className="field">
            <label className="label">Số điện thoại</label>
            <input className="input" value={account?.phone || 'Chưa có'} disabled />
          </div>
          </>)}
          {profileErr && <div className="error-text mb-8">{profileErr}</div>}
          {profileMsg && <div className="notice good mb-16">{profileMsg}</div>}
          <button className="btn btn-primary" disabled={savingProfile} type="submit">
            {savingProfile ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </form>

        {isGuest ? (
          <div className="card">
            <h3>Lưu tiến độ của bé</h3>
            <p className="mt-0">Bé đang học không cần tài khoản, điểm chỉ lưu trên thiết bị này. Tạo tài khoản để học tiếp trên máy khác.</p>
            <div className="flex gap-12" style={{ flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary">Tạo tài khoản</Link>
              <Link to="/login" className="btn btn-outline">Đăng nhập</Link>
            </div>
          </div>
        ) : (<>
        <form onSubmit={changePassword} className="card mb-24">
          <h3 className="mt-0">Đổi mật khẩu</h3>
          <div className="field">
            <label className="label">Mật khẩu hiện tại</label>
            <input className="input" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
          </div>
          <div className="field">
            <label className="label">Mật khẩu mới</label>
            <input className="input" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} />
          </div>
          <div className="field">
            <label className="label">Nhập lại mật khẩu mới</label>
            <input className="input" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={8} />
          </div>
          {pwErr && <div className="error-text mb-8">{pwErr}</div>}
          {pwMsg && <div className="notice good mb-16">{pwMsg}</div>}
          <button className="btn btn-primary" disabled={pwBusy} type="submit">
            {pwBusy ? 'Đang đổi...' : 'Đổi mật khẩu'}
          </button>
        </form>

        <div className="flex gap-12" style={{ flexWrap: 'wrap' }}>
          <button className="btn btn-outline" onClick={switchProfile}>Đổi hồ sơ khác</button>
          <button className="btn btn-ghost" onClick={logout}>Đăng xuất</button>
        </div>
        </>)}
      </div>
    </div>
  );
}
