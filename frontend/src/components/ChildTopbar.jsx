import { Link, NavLink } from 'react-router-dom';

const navLinkClass = ({ isActive }) => `btn btn-ghost btn-sm${isActive ? ' active' : ''}`;

export default function ChildTopbar({ child }) {
  return (
    <div className="topbar">
      <Link to="/home" className="brand">
        <img src="/logo-icon.png" alt="" className="brand-icon" />
        IQAZ Kids
      </Link>
      <div className="flex gap-12" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
        <NavLink to="/explore" className={navLinkClass}>Bé khám phá</NavLink>
        <NavLink to="/grades" className={navLinkClass}>Lớp 1-5</NavLink>
        <NavLink to="/assessments" className={navLinkClass}>Test IQ</NavLink>
        <NavLink to="/stories" className={navLinkClass}>Truyện online</NavLink>
        <NavLink to="/games" className={navLinkClass}>Game vui</NavLink>
        <span className="badge">⭐ Level {child?.level ?? 1}</span>
        <span className="badge badge-xp">✨ {child?.totalXp ?? 0} XP</span>
        <span className="badge badge-streak">🔥 {child?.currentStreak ?? 0} ngày</span>
        <NavLink to="/profile" className={({ isActive }) => `profile-pill${isActive ? ' active' : ''}`}>
          <span style={{ fontSize: 20 }}>{child?.avatar || '🙂'}</span>
          <span>{child?.nickname || 'Hồ sơ'}</span>
        </NavLink>
      </div>
    </div>
  );
}
