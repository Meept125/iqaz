import { Link } from 'react-router-dom';
import Pic from './Pic.jsx';

const TINTS = ['sky', 'yellow', 'mint', 'coral', 'peach'];

// Ô chọn lớn cho bé: hình to để bé chưa biết đọc cũng nhận ra.
export default function Tile({ to, onClick, tint, index = 0, title, note, pic, size = 104, className = '' }) {
  const cls = `tile tint-${tint || TINTS[index % TINTS.length]} ${className}`;
  const inner = (
    <>
      <span className="tile-text">
        <span className="tile-title">{title}</span>
        {note && <span className="tile-note">{note}</span>}
      </span>
      <Pic char={pic} size={size} className="tile-pic" />
    </>
  );
  if (to) return <Link to={to} className={cls}>{inner}</Link>;
  return <button type="button" className={cls} onClick={onClick}>{inner}</button>;
}
