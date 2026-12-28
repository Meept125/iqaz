export default function FillBlank({ content, value, onChange, feedback }) {
  const blanks = value?.blanks || content.blanks.map(() => '');

  function setBlank(i, text) {
    const next = [...blanks];
    next[i] = text;
    onChange({ blanks: next });
  }

  return (
    <div>
      {content.blanks.map((b, i) => (
        <div key={b.id} className="field">
          <input
            className="input"
            style={feedback ? { borderColor: feedback.isCorrect ? 'var(--success)' : 'var(--danger)' } : undefined}
            value={blanks[i] || ''}
            disabled={!!feedback}
            onChange={(e) => setBlank(i, e.target.value)}
            placeholder="Nhập câu trả lời..."
          />
        </div>
      ))}
    </div>
  );
}
