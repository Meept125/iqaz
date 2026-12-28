export default function WordScramble({ content, value, onChange, feedback }) {
  return (
    <div>
      <div className="pill-list mb-16">
        {content.letters.map((l, i) => (
          <span key={i} className="pill" style={{ cursor: 'default', fontSize: 20 }}>{l}</span>
        ))}
      </div>
      {content.hint && <p className="muted mb-16">💡 Gợi ý: {content.hint}</p>}
      <input
        className="input"
        style={feedback ? { borderColor: feedback.isCorrect ? 'var(--success)' : 'var(--danger)' } : undefined}
        value={value?.value || ''}
        disabled={!!feedback}
        onChange={(e) => onChange({ value: e.target.value })}
        placeholder="Ghép các chữ cái thành một từ..."
      />
    </div>
  );
}
