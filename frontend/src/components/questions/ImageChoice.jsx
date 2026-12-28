export default function ImageChoice({ content, value, onChange, feedback }) {
  const selected = value?.option_ids?.[0];
  return (
    <div className="grid grid-3">
      {content.image_options.map((opt) => {
        let cls = 'option-btn';
        if (feedback) {
          if (opt.id === selected) cls += feedback.isCorrect ? ' correct' : ' incorrect';
        } else if (opt.id === selected) {
          cls += ' selected';
        }
        return (
          <button key={opt.id} type="button" className={cls} disabled={!!feedback} onClick={() => onChange({ option_ids: [opt.id] })}>
            {opt.image_url && <img src={opt.image_url} alt={opt.text || ''} />}
            {opt.text}
          </button>
        );
      })}
    </div>
  );
}
