import { useState } from 'react';

const EMOJI_RE = /\p{Extended_Pictographic}/u;

function fileFor(emoji) {
  return [...emoji].map((c) => c.codePointAt(0).toString(16)).filter((c) => c !== 'fe0f').join('-');
}

// Vẽ một emoji bằng bộ hình phẳng trong public/emoji để máy nào cũng thấy giống nhau. Chữ cái và
// chữ số hiện bằng font tiêu đề; emoji chưa có hình thì hiện emoji của máy.
export default function Pic({ char, size = 32, label = '', className = '' }) {
  const [failed, setFailed] = useState(null);
  const text = String(char || '🙂');
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };

  if (/^\d/.test(text) || !EMOJI_RE.test(text)) {
    return (
      <span className={`pic pic-text ${className}`} style={{ fontSize: size * 0.85, height: size }} {...a11y}>
        {text.replace(/[\ufe0f\u20e3]/g, '')}
      </span>
    );
  }
  if (failed === text) {
    return <span className={`pic ${className}`} style={{ fontSize: size * 0.82, height: size }} {...a11y}>{text}</span>;
  }
  return (
    <img
      className={`pic ${className}`}
      src={`/emoji/${fileFor(text)}.svg`}
      alt={label}
      width={size}
      height={size}
      draggable={false}
      onError={() => setFailed(text)}
    />
  );
}
