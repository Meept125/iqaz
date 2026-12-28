import { Link } from 'react-router-dom';
import { LogOut } from 'lucide-react';

// Thanh trên cho phụ huynh, giáo viên và quản trị.
export default function StaffTopbar({ home = '/', role, email, onLogout, children }) {
  return (
    <div className="topbar">
      <div className="topbar-inner">
        <Link to={home} className="brand">
          <img src="/logo-icon.png" alt="" className="brand-icon" />
          <span className="brand-name">IQAZ Kids</span>
          {role && <span className="brand-role">{role}</span>}
        </Link>
        {children && <nav className="staff-nav">{children}</nav>}
        <div className="topbar-side">
          <span className="muted staff-email">{email}</span>
          <button className="btn btn-ghost btn-sm" onClick={onLogout}><LogOut size={17} aria-hidden="true" /> Đăng xuất</button>
        </div>
      </div>
    </div>
  );
}
