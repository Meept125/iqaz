import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BackButton({ to, onClick, children = 'Quay lại' }) {
  const inner = <><ArrowLeft size={18} aria-hidden="true" /> {children}</>;
  if (to) return <Link to={to} className="back-link">{inner}</Link>;
  return <button type="button" className="back-link" onClick={onClick}>{inner}</button>;
}
