import { useState } from 'react';

export default function Matching({ content, value, onChange, feedback }) {
  const pairs = value?.pairs || [];
  const [selectedLeft, setSelectedLeft] = useState(null);

  const pairedRightIds = new Set(pairs.map((p) => p.right_id));
  const pairedLeftIds = new Set(pairs.map((p) => p.left_id));

  // Hai mục đã nối với nhau mang cùng một số để bé nhìn ra cặp.
  function pairNumber(itemId, side) {
    const i = pairs.findIndex((p) => p[side] === itemId);
    return i === -1 ? null : <span className="badge" style={{ float: 'right' }}>{i + 1}</span>;
  }

  function handleLeftClick(leftId) {
    if (feedback) return;
    setSelectedLeft(leftId === selectedLeft ? null : leftId);
  }

  function handleRightClick(rightId) {
    if (feedback) return;
    if (!selectedLeft) return;
    const next = pairs.filter((p) => p.left_id !== selectedLeft && p.right_id !== rightId);
    next.push({ left_id: selectedLeft, right_id: rightId });
    onChange({ pairs: next });
    setSelectedLeft(null);
  }

  return (
    <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <div>
        <div className="label">Cột A</div>
        {content.left_items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`option-btn ${selectedLeft === item.id ? 'selected' : ''} ${pairedLeftIds.has(item.id) ? 'used' : ''}`}
            style={pairedLeftIds.has(item.id) ? { pointerEvents: 'auto', opacity: 1, borderColor: 'var(--primary)' } : undefined}
            onClick={() => handleLeftClick(item.id)}
            disabled={!!feedback}
          >
            {item.text} {pairNumber(item.id, 'left_id')}
          </button>
        ))}
      </div>
      <div>
        <div className="label">Cột B</div>
        {content.right_items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`option-btn ${pairedRightIds.has(item.id) ? 'used' : ''}`}
            style={pairedRightIds.has(item.id) ? { pointerEvents: feedback ? 'none' : 'auto', opacity: 1, borderColor: 'var(--primary)' } : undefined}
            onClick={() => handleRightClick(item.id)}
            disabled={!!feedback}
          >
            {item.text} {pairNumber(item.id, 'right_id')}
          </button>
        ))}
      </div>
      <div style={{ gridColumn: '1 / -1' }} className="muted">
        Chọn 1 mục ở Cột A rồi chọn mục tương ứng ở Cột B để nối. {pairs.length}/{content.left_items.length} cặp đã nối.
      </div>
    </div>
  );
}
