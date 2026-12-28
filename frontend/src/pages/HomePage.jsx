import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ChildTopbar from '../components/ChildTopbar.jsx';

const MENU_BLOCKS = [
  { to: '/explore', icon: '👀', name: 'Bé khám phá', desc: 'Nhìn, nghe và học từ mới', gradient: 'linear-gradient(135deg, #ff8a75, #ffb199)' },
  { to: '/grades', icon: '🎓', name: 'Lớp 1-5', desc: 'Học theo lớp và môn học', gradient: 'linear-gradient(135deg, #6a5cf2, #9b8ffb)' },
  { to: '/assessments', icon: '🧠', name: 'Test IQ', desc: 'Khám phá hồ sơ tư duy của bé', gradient: 'linear-gradient(135deg, #8f7ff5, #ff8a75)' },
  { to: '/stories', icon: '📚', name: 'Truyện online', desc: 'Đọc truyện cổ tích, hài, phiêu lưu', gradient: 'linear-gradient(135deg, #16a672, #5fd6a4)' },
  { to: '/games', icon: '🎮', name: 'Game vui', desc: 'Chơi mà học, học mà chơi', gradient: 'linear-gradient(135deg, #ffb703, #ff8a75)' },
  { to: '/profile', icon: '🙋', name: 'Hồ sơ', desc: 'Avatar, tên, mật khẩu của bé', gradient: 'linear-gradient(135deg, #16a672, #6a5cf2)' },
];

const UTILITY_LINKS = [
  { to: '/progress', icon: '📈', name: 'Tiến độ học tập' },
  { to: '/join-class', icon: '🏫', name: 'Tham gia lớp học' },
  { to: '/assignments', icon: '📝', name: 'Bài tập được giao' },
];

export default function HomePage() {
  const { child } = useAuth();

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <div className="container">
        <div className="page-banner mb-24" style={{ position: 'relative' }}>
          <img src="/banner-hero.jpg" alt="IQAZ Kids - Phát triển tư duy" />
          <div className="banner-cta">
            <Link to="/explore" className="btn btn-primary">🚀 Bắt đầu học</Link>
            <Link to="/assessments" className="btn" style={{ background: 'white', color: 'var(--primary)' }}>🧠 Khám phá Test IQ</Link>
          </div>
        </div>

        <h3 className="mt-0 mb-16">Khám phá IQAZ Kids</h3>
        <div className="grid grid-3 mb-24">
          {MENU_BLOCKS.map((b) => (
            <Link key={b.to} to={b.to} className="thumb-card" style={{ textDecoration: 'none' }}>
              <div className="thumb" style={{ background: b.gradient }}>
                <span className="thumb-icon">{b.icon}</span>
              </div>
              <div className="thumb-body">
                <div style={{ fontWeight: 700, fontSize: 17 }}>{b.name}</div>
                <div className="muted" style={{ fontSize: 12 }}>{b.desc}</div>
              </div>
            </Link>
          ))}
        </div>

        <h3 className="mb-16">Tiện ích khác</h3>
        <div className="grid grid-3">
          {UTILITY_LINKS.map((u) => (
            <Link key={u.to} to={u.to} className="card-sm" style={{ border: '2px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 24 }}>{u.icon}</span>
              <span style={{ fontWeight: 700 }}>{u.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
