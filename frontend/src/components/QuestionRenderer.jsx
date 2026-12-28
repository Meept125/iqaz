import MultipleChoice from './questions/MultipleChoice.jsx';
import ImageChoice from './questions/ImageChoice.jsx';
import AudioChoice from './questions/AudioChoice.jsx';
import FillBlank from './questions/FillBlank.jsx';
import Matching from './questions/Matching.jsx';
import Ordering from './questions/Ordering.jsx';
import WordScramble from './questions/WordScramble.jsx';

const COMPONENTS = {
  MULTIPLE_CHOICE: MultipleChoice,
  IMAGE_CHOICE: ImageChoice,
  AUDIO_CHOICE: AudioChoice,
  FILL_BLANK: FillBlank,
  MATCHING: Matching,
  ORDERING: Ordering,
  DRAG_DROP: Ordering,
  WORD_SCRAMBLE: WordScramble,
};

export default function QuestionRenderer({ question, value, onChange, feedback }) {
  const Comp = COMPONENTS[question.type];
  if (!Comp) return <p className="error-text">Loại câu hỏi chưa được hỗ trợ: {question.type}</p>;
  // Hình/âm thanh minh họa cho đề bài (content.prompt_image_url/prompt_audio_url) - dùng cho MỌI
  // loại câu hỏi, khác với image_options/audio_url riêng của IMAGE_CHOICE/AUDIO_CHOICE (đó là một
  // phần của câu hỏi/đáp án). Giáo viên tải lên từ form "+ Thêm câu hỏi" (xem PromptImageUploader/
  // PromptAudioUploader trong TeacherExercisePage.jsx) chỉ để minh họa, không phải một đáp án.
  return (
    <>
      {question.content?.prompt_image_url && (
        <img
          src={question.content.prompt_image_url}
          alt=""
          style={{ display: 'block', maxWidth: '100%', maxHeight: 280, margin: '0 auto 16px', borderRadius: 12 }}
        />
      )}
      {question.content?.prompt_audio_url && (
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <audio controls src={question.content.prompt_audio_url} />
        </div>
      )}
      <Comp content={question.content} value={value} onChange={onChange} feedback={feedback} />
    </>
  );
}
