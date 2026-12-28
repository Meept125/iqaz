import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ChildTopbar from '../components/ChildTopbar.jsx';
import Tile from '../components/Tile.jsx';
import Pic from '../components/Pic.jsx';

const SECTIONS = [
  { to: '/explore', pic: '🦁', title: 'Bé khám phá', note: 'Nhìn hình, nghe đọc và học từ mới', tint: 'sky', wide: true },
  { to: '/grades', pic: '🎓', title: 'Lớp 1-5', note: 'Toán, Tiếng Việt, Tiếng Anh theo từng lớp', tint: 'mint', wide: true },
  { to: '/assessments', pic: '🧠', title: 'Test IQ', note: 'Khám phá tư duy của bé', tint: 'coral' },
  { to: '/stories', pic: '📚', title: 'Truyện online', note: 'Cổ tích, hài, phiêu lưu', tint: 'yellow' },
  { to: '/games', pic: '🎮', title: 'Game vui', note: 'Chơi mà học', tint: 'peach' },
];

const LINKS = [
  { to: '/progress', pic: '📈', name: 'Tiến độ học tập' },
  { to: '/assignments', pic: '📝', name: 'Bài tập được giao' },
  { to: '/join-class', pic: '🏫', name: 'Tham gia lớp học' },
  { to: '/profile', pic: child => child?.avatar || '🙂', name: 'Hồ sơ của bé' },
];

export default function HomePage() {
  const { child } = useAuth();
  const streak = child?.currentStreak ?? 0;

  return (
    <div className="app-shell">
      <ChildTopbar child={child} />
      <header className="page-header home-hero tone-blue">
        <div className="page-header-inner">
          <div className="page-header-text">
            <h1><span>Chào {child?.nickname || 'bé'}, </span><span>hôm nay học gì nào?</span></h1>
            <p>
              {streak > 0
                ? `Bé đã học ${streak} ngày liên tiếp. Học thêm một bài để giữ chuỗi nhé!`
                : 'Học một bài hôm nay để bắt đầu chuỗi ngày học của bé.'}
            </p>
            <div className="hero-actions">
              <Link to="/progress" className="btn btn-white">Học bài hôm nay</Link>
              <Link to="/assessments" className="btn btn-line">Làm Test IQ</Link>
            </div>
          </div>
          <img className="hero-art" src="/banner-hero.jpg" alt="Hai bạn nhỏ học cùng IQAZ Kids" />
        </div>
      </header>

      <div className="container">
        <div className="home-tiles mb-24">
          {SECTIONS.map(({ wide, ...s }) => (
            <Tile key={s.to} {...s} size={wide ? 148 : 112} className={wide ? 'wide' : ''} />
          ))}
        </div>

        <h2 className="mt-40 mb-16">Góc của bé</h2>
        <div className="quick-links">
          {LINKS.map((u) => (
            <Link key={u.to} to={u.to} className="card-sm quick-link">
              <Pic char={typeof u.pic === 'function' ? u.pic(child) : u.pic} size={36} />
              <span>{u.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
