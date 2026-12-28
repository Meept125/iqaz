export default function MultipleChoice({ content, value, onChange, feedback }) {
  const selected = value?.option_ids?.[0];
  return (
    <div>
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
