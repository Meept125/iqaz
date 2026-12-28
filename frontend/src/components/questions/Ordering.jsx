export default function Ordering({ content, value, onChange, feedback }) {
  const ordered = value?.ordered_item_ids || [];
  const remaining = content.items.filter((i) => !ordered.includes(i.id));

  function add(id) {
    if (feedback) return;
    onChange({ ordered_item_ids: [...ordered, id] });
  }
  function removeAt(idx) {
    if (feedback) return;
    const next = ordered.filter((_, i) => i !== idx);
    onChange({ ordered_item_ids: next });
  }
  function textOf(id) {
    return content.items.find((i) => i.id === id)?.text;
  }

  return (
    <div>
      <div className="muted mb-8" style={{ fontSize: 12, fontWeight: 700 }}>THỨ TỰ ĐÃ CHỌN (bấm để bỏ)</div>
      <div className="flex gap-8 mb-16" style={{ flexWrap: 'wrap', minHeight: 44 }}>
        {ordered.length === 0 && <span className="muted">Chưa chọn mục nào</span>}
        {ordered.map((id, idx) => (
          <button key={id + idx} type="button" className="pill selected" onClick={() => removeAt(idx)} disabled={!!feedback}>
            {idx + 1}. {textOf(id)}
          </button>
        ))}
      </div>
      <div className="muted mb-8" style={{ fontSize: 12, fontWeight: 700 }}>BẤM ĐỂ THÊM VÀO THỨ TỰ</div>
      <div className="pill-list">
        {remaining.map((item) => (
          <button key={item.id} type="button" className="pill" onClick={() => add(item.id)} disabled={!!feedback}>
            {item.text}
          </button>
        ))}
      </div>
    </div>
  );
}
