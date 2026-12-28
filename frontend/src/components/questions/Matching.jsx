import { useState } from 'react';

export default function Matching({ content, value, onChange, feedback }) {
  const pairs = value?.pairs || [];
  const [selectedLeft, setSelectedLeft] = useState(null);

  const pairedRightIds = new Set(pairs.map((p) => p.right_id));
  const pairedLeftIds = new Set(pairs.map((p) => p.left_id));

  function rightIdFor(leftId) {
    return pairs.find((p) => p.left_id === leftId)?.right_id;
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
    <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 24 }}>
      <div>
        <div className="muted mb-8" style={{ fontSize: 12, fontWeight: 700 }}>CỘT A</div>
        {content.left_items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`option-btn ${selectedLeft === item.id ? 'selected' : ''} ${pairedLeftIds.has(item.id) ? 'used' : ''}`}
            style={pairedLeftIds.has(item.id) ? { pointerEvents: 'auto', opacity: 1, borderColor: 'var(--primary)' } : undefined}
            onClick={() => handleLeftClick(item.id)}
            disabled={!!feedback}
          >
            {item.text} {pairedLeftIds.has(item.id) ? '🔗' : ''}
          </button>
        ))}
      </div>
      <div>
        <div className="muted mb-8" style={{ fontSize: 12, fontWeight: 700 }}>CỘT B</div>
        {content.right_items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`option-btn ${pairedRightIds.has(item.id) ? 'used' : ''}`}
            style={pairedRightIds.has(item.id) ? { pointerEvents: feedback ? 'none' : 'auto', opacity: 1, borderColor: 'var(--primary)' } : undefined}
            onClick={() => handleRightClick(item.id)}
            disabled={!!feedback}
          >
            {item.text} {pairedRightIds.has(item.id) ? '🔗' : ''}
          </button>
        ))}
      </div>
      <div style={{ gridColumn: '1 / -1' }} className="muted">
        Chọn 1 mục ở Cột A rồi chọn mục tương ứng ở Cột B để nối. {pairs.length}/{content.left_items.length} cặp đã nối.
      </div>
    </div>
  );
}
