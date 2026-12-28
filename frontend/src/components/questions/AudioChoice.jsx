export default function AudioChoice({ content, value, onChange, feedback }) {
  const selected = value?.option_ids?.[0];
  return (
    <div>
      <div className="card-sm mb-16" style={{ background: '#f8f9ff', textAlign: 'center' }}>
        {content.audio_url ? (
          <audio controls src={content.audio_url} />
        ) : (
          <span className="muted">🔊 (Bản demo chưa có file âm thanh - hãy đọc gợi ý và chọn đáp án)</span>
        )}
      </div>
      {content.options.map((opt) => {
        let cls = 'option-btn';
        if (feedback) {
          if (opt.id === selected) cls += feedback.isCorrect ? ' correct' : ' incorrect';
        } else if (opt.id === selected) {
          cls += ' selected';
        }
        return (
          <button key={opt.id} type="button" className={cls} disabled={!!feedback} onClick={() => onChange({ option_ids: [opt.id] })}>
            {opt.text}
          </button>
        );
      })}
    </div>
  );
}
