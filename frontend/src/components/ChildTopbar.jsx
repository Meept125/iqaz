import { Link, NavLink } from 'react-router-dom';
import { BookOpen, Brain, Compass, Flame, Gamepad2, GraduationCap, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Pic from './Pic.jsx';

const NAV = [
  { to: '/explore', label: 'Khám phá', icon: Compass, tone: 'blue' },
  { to: '/grades', label: 'Lớp 1-5', icon: GraduationCap, tone: 'green' },
  { to: '/assessments', label: 'Test IQ', icon: Brain, tone: 'coral' },
  { to: '/stories', label: 'Truyện', icon: BookOpen, tone: 'yellow' },
  { to: '/games', label: 'Game', icon: Gamepad2, tone: 'orange' },
];

export default function ChildTopbar({ child }) {
  const { isGuest } = useAuth();
  const streak = child?.currentStreak ?? 0;
  const xp = child?.totalXp ?? 0;
  return (
    <div className="topbar has-tabs">
      <div className="topbar-inner">
        <Link to="/home" className="brand">
          <img src="/logo-icon.png" alt="" className="brand-icon" />
          <span className="brand-name">IQAZ Kids</span>
        </Link>
        <nav className="main-nav" aria-label="Mục chính">
          {NAV.map(({ to, label, icon: Icon, tone }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-item tone-${tone}${isActive ? ' active' : ''}`}>
              <Icon size={20} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="topbar-side">
          <span className="stat-mini streak" title={`Chuỗi ${streak} ngày học liên tiếp`}>
            <Flame size={20} aria-hidden="true" /> {streak}<span className="sr-only"> ngày liên tiếp</span>
          </span>
          <span className="stat-mini xp" title={`${xp} điểm kinh nghiệm`}>
            <Sparkles size={20} aria-hidden="true" /> {xp}<span className="sr-only"> điểm kinh nghiệm</span>
          </span>
          {isGuest && <Link to="/login" className="btn btn-outline btn-sm guest-login">Đăng nhập</Link>}
          <NavLink to="/profile" className={({ isActive }) => `profile-pill${isActive ? ' active' : ''}`}>
            <span className="avatar"><Pic char={child?.avatar} size={30} /></span>
            <span className="profile-text">
              <strong>{child?.nickname || 'Hồ sơ'}</strong>
              <small>Cấp {child?.level ?? 1}</small>
            </span>
          </NavLink>
        </div>
      </div>
    </div>
  );
}
