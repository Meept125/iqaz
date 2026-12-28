import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Upload } from 'lucide-react';
import BackButton from '../components/BackButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import TeacherTopbar from '../components/TeacherTopbar.jsx';
import { parseDeExcelFile } from '../utils/excelImport.js';
import {
  buildMultipleChoice,
  buildFillBlank,
  buildOrdering,
  buildMatching,
  buildWordScramble,
  buildImageChoice,
  buildAudioChoice,
} from '../utils/questionBuilders.js';

export default function TeacherExercisePage() {
  const { id: exerciseId } = useParams();
  const { userToken } = useAuth();
  const [exercises, setExercises] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const exercise = exercises.find((e) => e.id === exerciseId);
  const notify = (msg) => { setMessage(msg); setError(''); setTimeout(() => setMessage(''), 4000); };
  const fail = (err) => setError(err.message || String(err));

  const refreshExercises = () => api.teacher.listExercises(userToken).then((d) => setExercises(d.exercises)).catch(fail);
  const refreshQuestions = () => api.teacher.listQuestions(userToken, exerciseId).then((d) => setQuestions(d.questions)).catch(fail);

  useEffect(() => { refreshExercises(); refreshQuestions(); }, [exerciseId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function remove(questionId) {
    try {
      await api.teacher.deleteQuestion(userToken, exerciseId, questionId);
      refreshQuestions();
      notify('Đã xóa câu hỏi');
    } catch (err) {
      fail(err);
    }
  }

  // Thêm hàng loạt câu hỏi vào đề đang mở từ 1 file Excel (theo mẫu docs/sample-de/mau-de-excel.xlsx)
  // hoặc file JSON {questions:[...]} / mảng questions - chờ xác nhận trước khi thêm thật.
  const [uploading, setUploading] = useState(false);
  const [pending, setPending] = useState(null); // { fileName, questions, rowErrors }

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      if (/\.xlsx$/i.test(file.name)) {
        const { questions: qs, rowErrors } = await parseDeExcelFile(file);
        if (qs.length === 0) throw new Error('Không đọc được câu hỏi nào hợp lệ từ file Excel này');
        setPending({ fileName: file.name, questions: qs, rowErrors });
      } else {
        const text = await file.text();
        let parsed;
        try {
          parsed = JSON.parse(text);
        } catch {
          throw new Error('File cần là .xlsx (theo file mẫu) hoặc .json hợp lệ');
        }
        const qs = Array.isArray(parsed) ? parsed : parsed.questions;
        if (!Array.isArray(qs) || qs.length === 0) {
          throw new Error('File cần là một mảng câu hỏi, hoặc có "questions" (xem file mẫu trong docs/sample-de/)');
        }
        setPending({ fileName: file.name, questions: qs, rowErrors: [] });
      }
    } catch (err) {
      fail(err);
    }
  }

  async function confirmBulkAdd() {
    setUploading(true);
    try {
      let added = 0;
      for (const q of pending.questions) {
        await api.teacher.addQuestion(userToken, exerciseId, q);
        added += 1;
      }
      setPending(null);
      refreshQuestions();
      notify(`Đã thêm ${added} câu hỏi từ file`);
    } catch (err) {
      fail(err.details ? new Error(`${err.message}: ${err.details.join('; ')}`) : err);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="app-shell">
      <TeacherTopbar />
      <div className="container">
        <BackButton to="/teacher#de-cua-toi">Tất cả đề</BackButton>
        <h1 className="mb-24" style={{ fontSize: 36 }}>{exercise?.title || 'Đề'}</h1>
        {message && <div className="notice good mb-16" role="status">{message}</div>}
        {error && <div className="error-text mb-16">{error}</div>}

        <div className="card mb-24">
          <div className="flex-between">
            <h3 className="mt-0">Câu hỏi trong đề ({questions.length})</h3>
            <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={18} aria-hidden="true" /> Thêm câu hỏi từ file
              <input type="file" accept=".xlsx,.json,application/json" onChange={handleFileSelect} style={{ display: 'none' }} />
            </label>
          </div>
          {questions.length === 0 && (
            <p className="muted">
              Chưa có câu hỏi nào. Thêm câu hỏi bên dưới (nhập tay hoặc tải file Excel/JSON) để có thể
              giao bài tập này. <a href="/mau-de-excel.xlsx" download>Tải file Excel mẫu</a>.
            </p>
          )}
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead><tr><th>Câu hỏi</th><th>Loại</th><th></th></tr></thead>
              <tbody>
                {questions.map((q) => (
                  <tr key={q.id}>
                    <td>{q.prompt}</td>
                    <td>{FRIENDLY_TYPES.find((t) => t.value === q.type)?.label || q.type}</td>
                    <td><button className="btn btn-ghost btn-sm" onClick={() => remove(q.id)}>Xóa</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pending && (
            <div className="card-sm mt-16" style={{ borderColor: 'var(--primary)' }}>
              <div style={{ fontWeight: 700 }}>{pending.fileName}</div>
              <p className="muted" style={{ fontSize: 13 }}>Đọc được {pending.questions.length} câu hỏi hợp lệ.</p>
              {pending.rowErrors.length > 0 && (
                <div className="error-text mb-8">
                  {pending.rowErrors.length} dòng bị bỏ qua do lỗi:
                  <ul style={{ margin: '4px 0 0 18px', padding: 0 }}>
                    {pending.rowErrors.map((e, i) => <li key={i}>Dòng {e.row}: {e.message}</li>)}
                  </ul>
                </div>
              )}
              <div className="flex gap-8">
                <button className="btn btn-primary btn-sm" disabled={uploading} onClick={confirmBulkAdd}>
                  {uploading ? 'Đang thêm...' : `Thêm ${pending.questions.length} câu hỏi`}
                </button>
                <button className="btn btn-ghost btn-sm" disabled={uploading} onClick={() => setPending(null)}>Hủy</button>
              </div>
            </div>
          )}
        </div>

        <AddQuestionForm
          token={userToken}
          exerciseId={exerciseId}
          onCreated={() => { refreshQuestions(); notify('Đã thêm câu hỏi'); }}
          onError={fail}
        />
      </div>
    </div>
  );
}

const FRIENDLY_TYPES = [
  { value: 'MULTIPLE_CHOICE', label: 'Trắc nghiệm' },
  { value: 'FILL_BLANK', label: 'Điền đáp án' },
  { value: 'ORDERING', label: 'Sắp xếp thứ tự' },
  { value: 'MATCHING', label: 'Nối cặp' },
  { value: 'WORD_SCRAMBLE', label: 'Xếp chữ thành từ' },
  { value: 'IMAGE_CHOICE', label: 'Chọn hình ảnh' },
  { value: 'AUDIO_CHOICE', label: 'Nghe và chọn đáp án' },
];

// Trạng thái chung cho 1 ô chọn file ảnh/âm thanh: preview tức thì (URL cục bộ) trong lúc chờ, rồi
// "uploadedUrl" khi server trả về URL thật (xem PromptImageUploader/AudioUploader/ImageChoiceEditor).
function emptyMediaSlot() {
  return { previewUrl: '', uploadedUrl: '', uploading: false, error: '', text: '' };
}

function AddQuestionForm({ token, exerciseId, onCreated, onError }) {
  const [type, setType] = useState('MULTIPLE_CHOICE');
  const [prompt, setPrompt] = useState('');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [maxScore, setMaxScore] = useState(1);
  const [hintText, setHintText] = useState('');

  // Trắc nghiệm
  const [options, setOptions] = useState(['', '']);
  const [correctIndex, setCorrectIndex] = useState(0);
  // Điền đáp án
  const [acceptedAnswersText, setAcceptedAnswersText] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  // Sắp xếp thứ tự
  const [orderItems, setOrderItems] = useState(['', '']);
  // Nối cặp
  const [pairs, setPairs] = useState([{ left: '', right: '' }, { left: '', right: '' }]);
  // Xếp chữ thành từ
  const [word, setWord] = useState('');
  // Chọn hình ảnh
  const [imageOptions, setImageOptions] = useState([emptyMediaSlot(), emptyMediaSlot()]);
  const [correctImageIndex, setCorrectImageIndex] = useState(0);
  // Nghe và chọn đáp án: 1 file âm thanh học sinh nghe + các lựa chọn trả lời bằng chữ (giống Trắc nghiệm)
  const [audioOptions, setAudioOptions] = useState(['', '']);
  const [correctAudioIndex, setCorrectAudioIndex] = useState(0);
  const [audioClip, setAudioClip] = useState(emptyMediaSlot());
  // Hình/âm thanh minh họa cho đề bài - dùng chung cho MỌI loại câu hỏi (khác với ảnh đáp án của
  // IMAGE_CHOICE hay âm thanh câu hỏi của AUDIO_CHOICE ở trên), hiển thị phía trên đề bài cho học
  // sinh xem/nghe (xem content.prompt_image_url/prompt_audio_url, QuestionRenderer.jsx).
  const [promptImage, setPromptImage] = useState(emptyMediaSlot());
  const [promptAudio, setPromptAudio] = useState(emptyMediaSlot());

  function resetCommon() {
    setPrompt('');
    setHintText('');
  }

  async function submitFriendly(e) {
    e.preventDefault();
    try {
      let built;
      switch (type) {
        case 'MULTIPLE_CHOICE':
          built = buildMultipleChoice({ options: options.map((text) => ({ text })), correctIndex });
          break;
        case 'FILL_BLANK':
          built = buildFillBlank({ acceptedAnswersText, caseSensitive });
          break;
        case 'ORDERING':
          built = buildOrdering({ items: orderItems });
          break;
        case 'MATCHING':
          built = buildMatching({ pairs });
          break;
        case 'WORD_SCRAMBLE':
          built = buildWordScramble({ word, hint: hintText || undefined });
          break;
        case 'IMAGE_CHOICE':
          if (imageOptions.some((o) => o.uploading)) throw new Error('Còn ảnh đang tải lên, vui lòng đợi xong rồi thêm câu hỏi');
          built = buildImageChoice({
            options: imageOptions.map((o) => ({ imageUrl: o.uploadedUrl, text: o.text })),
            correctIndex: correctImageIndex,
          });
          break;
        case 'AUDIO_CHOICE':
          if (audioClip.uploading) throw new Error('File âm thanh đang tải lên, vui lòng đợi xong rồi thêm câu hỏi');
          built = buildAudioChoice({
            options: audioOptions.map((text) => ({ text })),
            correctIndex: correctAudioIndex,
            audioUrl: audioClip.uploadedUrl,
          });
          break;
        default:
          throw new Error('Loại câu hỏi chưa hỗ trợ');
      }
      if (promptImage.uploading) throw new Error('Hình minh họa đang tải lên, vui lòng đợi xong rồi thêm câu hỏi');
      if (promptAudio.uploading) throw new Error('Âm thanh minh họa đang tải lên, vui lòng đợi xong rồi thêm câu hỏi');
      let content = built.content;
      if (promptImage.uploadedUrl) content = { ...content, prompt_image_url: promptImage.uploadedUrl };
      if (promptAudio.uploadedUrl) content = { ...content, prompt_audio_url: promptAudio.uploadedUrl };
      await api.teacher.addQuestion(token, exerciseId, {
        type,
        prompt,
        content,
        answer: built.answer,
        difficulty,
        maxScore: Number(maxScore) || 1,
        // WORD_SCRAMBLE's gợi ý nằm trong content.hint (luôn hiển thị), không dùng hintText.
        hintText: type !== 'WORD_SCRAMBLE' ? (hintText || undefined) : undefined,
      });
      resetCommon();
      setOptions(['', '']);
      setCorrectIndex(0);
      setAcceptedAnswersText('');
      setOrderItems(['', '']);
      setPairs([{ left: '', right: '' }, { left: '', right: '' }]);
      setWord('');
      setImageOptions([emptyMediaSlot(), emptyMediaSlot()]);
      setCorrectImageIndex(0);
      setAudioOptions(['', '']);
      setCorrectAudioIndex(0);
      setAudioClip(emptyMediaSlot());
      setPromptImage(emptyMediaSlot());
      setPromptAudio(emptyMediaSlot());
      onCreated();
    } catch (err) {
      onError(err.details ? new Error(`${err.message}: ${err.details.join('; ')}`) : err);
    }
  }

  return (
    <div className="card">
      <h3 className="mt-0">Thêm câu hỏi</h3>
      <form onSubmit={submitFriendly}>
        <div className="grid grid-2">
          <div className="field">
            <label className="label">Loại câu hỏi</label>
            <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
              {FRIENDLY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="label">Độ khó</label>
            <select className="input" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="EASY">Dễ</option>
              <option value="MEDIUM">Trung bình</option>
              <option value="HARD">Khó</option>
            </select>
          </div>
        </div>
        <div className="field">
          <label className="label">Đề bài (câu hỏi)</label>
          <input className="input" value={prompt} onChange={(e) => setPrompt(e.target.value)} required />
        </div>

        <PromptImageUploader token={token} image={promptImage} setImage={setPromptImage} />
        <AudioUploader
          token={token}
          audio={promptAudio}
          setAudio={setPromptAudio}
          label="Âm thanh minh họa cho đề bài (tùy chọn, phát cho học sinh nghe)"
          chooseLabel="Chọn âm thanh minh họa"
        />

        {type === 'MULTIPLE_CHOICE' && (
          <OptionsEditor options={options} setOptions={setOptions} correctIndex={correctIndex} setCorrectIndex={setCorrectIndex} />
        )}
        {type === 'FILL_BLANK' && (
          <FillBlankEditor
            acceptedAnswersText={acceptedAnswersText}
            setAcceptedAnswersText={setAcceptedAnswersText}
            caseSensitive={caseSensitive}
            setCaseSensitive={setCaseSensitive}
          />
        )}
        {type === 'ORDERING' && <OrderingEditor items={orderItems} setItems={setOrderItems} />}
        {type === 'MATCHING' && <MatchingEditor pairs={pairs} setPairs={setPairs} />}
        {type === 'WORD_SCRAMBLE' && <WordScrambleEditor word={word} setWord={setWord} />}
        {type === 'IMAGE_CHOICE' && (
          <ImageChoiceEditor
            token={token}
            options={imageOptions}
            setOptions={setImageOptions}
            correctIndex={correctImageIndex}
            setCorrectIndex={setCorrectImageIndex}
          />
        )}
        {type === 'AUDIO_CHOICE' && (
          <>
            <AudioUploader
              token={token}
              audio={audioClip}
              setAudio={setAudioClip}
              label="File âm thanh học sinh sẽ nghe (bắt buộc)"
              chooseLabel="Chọn file âm thanh"
            />
            <OptionsEditor options={audioOptions} setOptions={setAudioOptions} correctIndex={correctAudioIndex} setCorrectIndex={setCorrectAudioIndex} />
          </>
        )}

        <div className="grid grid-2 mt-8">
          <div className="field">
            <label className="label">Điểm tối đa</label>
            <input className="input" type="number" min={1} value={maxScore} onChange={(e) => setMaxScore(e.target.value)} />
          </div>
          {type !== 'WORD_SCRAMBLE' && (
            <div className="field">
              <label className="label">Gợi ý (tùy chọn, học sinh bấm "Xem gợi ý" mới thấy)</label>
              <input className="input" value={hintText} onChange={(e) => setHintText(e.target.value)} />
            </div>
          )}
        </div>
        <button
          className="btn btn-primary"
          type="submit"
          disabled={
            promptImage.uploading ||
            promptAudio.uploading ||
            (type === 'IMAGE_CHOICE' && imageOptions.some((o) => o.uploading)) ||
            (type === 'AUDIO_CHOICE' && audioClip.uploading)
          }
        >
          Thêm câu hỏi
        </button>
      </form>
    </div>
  );
}

function OptionsEditor({ options, setOptions, correctIndex, setCorrectIndex }) {
  function update(i, text) {
    const next = [...options];
    next[i] = text;
    setOptions(next);
  }
  function add() {
    setOptions([...options, '']);
  }
  function remove(i) {
    if (options.length <= 2) return;
    const next = options.filter((_, idx) => idx !== i);
    setOptions(next);
    if (correctIndex >= next.length) setCorrectIndex(0);
    else if (correctIndex > i) setCorrectIndex(correctIndex - 1);
  }
  return (
    <div className="field">
      <label className="label">Các lựa chọn (chọn nút tròn ở lựa chọn đúng)</label>
      {options.map((opt, i) => (
        <div key={i} className="flex gap-8 mb-8" style={{ alignItems: 'center' }}>
          <input type="radio" name="correctOption" checked={correctIndex === i} onChange={() => setCorrectIndex(i)} />
          <input className="input" placeholder={`Lựa chọn ${i + 1}`} value={opt} onChange={(e) => update(i, e.target.value)} />
          {options.length > 2 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(i)}>✕</button>
          )}
        </div>
      ))}
      <button type="button" className="btn btn-outline btn-sm" onClick={add}>+ Thêm lựa chọn</button>
    </div>
  );
}

function FillBlankEditor({ acceptedAnswersText, setAcceptedAnswersText, caseSensitive, setCaseSensitive }) {
  return (
    <div className="field">
      <label className="label">Đáp án đúng (nhiều cách viết đúng cách nhau bởi dấu ";")</label>
      <input className="input" placeholder="Ví dụ: 8;tám" value={acceptedAnswersText} onChange={(e) => setAcceptedAnswersText(e.target.value)} required />
      <label className="flex gap-8 mt-8" style={{ alignItems: 'center', fontSize: 13, cursor: 'pointer' }}>
        <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} />
        Phân biệt chữ hoa/thường
      </label>
    </div>
  );
}

function OrderingEditor({ items, setItems }) {
  function update(i, text) {
    const next = [...items];
    next[i] = text;
    setItems(next);
  }
  function add() {
    setItems([...items, '']);
  }
  function remove(i) {
    if (items.length <= 2) return;
    setItems(items.filter((_, idx) => idx !== i));
  }
  return (
    <div className="field">
      <label className="label">Các mục, nhập theo ĐÚNG thứ tự từ trên xuống (hệ thống tự xáo trộn khi hiển thị)</label>
      {items.map((it, i) => (
        <div key={i} className="flex gap-8 mb-8" style={{ alignItems: 'center' }}>
          <span className="muted" style={{ width: 20 }}>{i + 1}.</span>
          <input className="input" placeholder={`Mục thứ ${i + 1}`} value={it} onChange={(e) => update(i, e.target.value)} />
          {items.length > 2 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(i)}>✕</button>
          )}
        </div>
      ))}
      <button type="button" className="btn btn-outline btn-sm" onClick={add}>+ Thêm mục</button>
    </div>
  );
}

function MatchingEditor({ pairs, setPairs }) {
  function update(i, side, text) {
    const next = [...pairs];
    next[i] = { ...next[i], [side]: text };
    setPairs(next);
  }
  function add() {
    setPairs([...pairs, { left: '', right: '' }]);
  }
  function remove(i) {
    if (pairs.length <= 2) return;
    setPairs(pairs.filter((_, idx) => idx !== i));
  }
  return (
    <div className="field">
      <label className="label">Các cặp tương ứng (Vế trái phải khớp đúng với Vế phải cùng dòng)</label>
      {pairs.map((p, i) => (
        <div key={i} className="flex gap-8 mb-8" style={{ alignItems: 'center' }}>
          <input className="input" placeholder="Vế trái" value={p.left} onChange={(e) => update(i, 'left', e.target.value)} />
          <span className="muted">↔</span>
          <input className="input" placeholder="Vế phải" value={p.right} onChange={(e) => update(i, 'right', e.target.value)} />
          {pairs.length > 2 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(i)}>✕</button>
          )}
        </div>
      ))}
      <button type="button" className="btn btn-outline btn-sm" onClick={add}>+ Thêm cặp</button>
    </div>
  );
}

function WordScrambleEditor({ word, setWord }) {
  return (
    <div className="field">
      <label className="label">Từ đúng (học sinh sẽ thấy các chữ cái bị xáo trộn và gõ lại từ)</label>
      <input className="input" value={word} onChange={(e) => setWord(e.target.value)} required />
    </div>
  );
}

// Ảnh minh họa CHUNG cho đề bài (content.prompt_image_url) - áp dụng cho MỌI loại câu hỏi, hiển thị
// phía trên đề bài cho học sinh (QuestionRenderer.jsx). Khác với ảnh đáp án riêng của IMAGE_CHOICE
// (ImageChoiceEditor bên dưới) - ảnh này chỉ để minh họa, không phải một lựa chọn trả lời.
function PromptImageUploader({ token, image, setImage }) {
  async function handleFile(file) {
    if (!file) return;
    const localPreview = URL.createObjectURL(file);
    setImage({ ...image, previewUrl: localPreview, uploadedUrl: '', uploading: true, error: '' });
    try {
      const { url } = await api.teacher.uploadImage(token, file);
      setImage((prev) => ({ ...prev, uploadedUrl: url, uploading: false }));
    } catch (err) {
      setImage((prev) => ({ ...prev, uploading: false, error: err.message || 'Tải ảnh lên thất bại' }));
    }
  }
  return (
    <div className="field">
      <label className="label">Hình minh họa cho đề bài (tùy chọn, hiển thị phía trên cho học sinh xem)</label>
      <div className="flex gap-8" style={{ alignItems: 'center' }}>
        {(image.uploadedUrl || image.previewUrl) && (
          <img
            src={image.uploadedUrl || image.previewUrl}
            alt=""
            style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }}
          />
        )}
        <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
          {image.uploadedUrl ? 'Đổi ảnh' : 'Chọn ảnh minh họa'}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            style={{ display: 'none' }}
            onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }}
          />
        </label>
        {(image.uploadedUrl || image.previewUrl) && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setImage({ previewUrl: '', uploadedUrl: '', uploading: false, error: '', text: '' })}
          >
            Bỏ ảnh
          </button>
        )}
      </div>
      {image.uploading && <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>Đang tải ảnh lên...</div>}
      {image.error && <div className="error-text" style={{ fontSize: 12, marginTop: 4 }}>{image.error}</div>}
    </div>
  );
}

// Upload 1 file âm thanh, dùng chung cho: âm thanh minh họa đề bài (content.prompt_audio_url, tùy
// chọn, mọi loại câu hỏi - xem QuestionRenderer.jsx) VÀ đoạn âm thanh cần nghe của "Nghe và chọn đáp
// án" (content.audio_url, bắt buộc cho loại này - xem AudioChoice.jsx renderer).
function AudioUploader({ token, audio, setAudio, label, chooseLabel }) {
  async function handleFile(file) {
    if (!file) return;
    const localPreview = URL.createObjectURL(file);
    setAudio({ ...audio, previewUrl: localPreview, uploadedUrl: '', uploading: true, error: '' });
    try {
      const { url } = await api.teacher.uploadAudio(token, file);
      setAudio((prev) => ({ ...prev, uploadedUrl: url, uploading: false }));
    } catch (err) {
      setAudio((prev) => ({ ...prev, uploading: false, error: err.message || 'Tải âm thanh lên thất bại' }));
    }
  }
  return (
    <div className="field">
      <label className="label">{label}</label>
      <div className="flex gap-8" style={{ alignItems: 'center' }}>
        {(audio.uploadedUrl || audio.previewUrl) && (
          <audio controls src={audio.uploadedUrl || audio.previewUrl} style={{ height: 32, maxWidth: 220 }} />
        )}
        <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
          {audio.uploadedUrl ? 'Đổi âm thanh' : chooseLabel}
          <input
            type="file"
            accept="audio/mpeg,audio/wav,audio/x-wav,audio/ogg,audio/webm,audio/mp4,audio/x-m4a,audio/aac"
            style={{ display: 'none' }}
            onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }}
          />
        </label>
        {(audio.uploadedUrl || audio.previewUrl) && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAudio(emptyMediaSlot())}>Bỏ âm thanh</button>
        )}
      </div>
      {audio.uploading && <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>Đang tải âm thanh lên...</div>}
      {audio.error && <div className="error-text" style={{ fontSize: 12, marginTop: 4 }}>{audio.error}</div>}
    </div>
  );
}

// Mỗi lựa chọn là 1 ảnh giáo viên tải lên từ máy (không cần biết URL/JSON) + chú thích tùy chọn.
// Ảnh được upload ngay khi chọn file (xem api.teacher.uploadImage), preview hiển thị tức thì bằng
// URL cục bộ trong lúc chờ, "uploadedUrl" chỉ có sau khi server trả về URL thật.
function ImageChoiceEditor({ token, options, setOptions, correctIndex, setCorrectIndex }) {
  function update(i, patch) {
    const next = [...options];
    next[i] = { ...next[i], ...patch };
    setOptions(next);
  }
  function add() {
    setOptions([...options, emptyMediaSlot()]);
  }
  function remove(i) {
    if (options.length <= 2) return;
    const next = options.filter((_, idx) => idx !== i);
    setOptions(next);
    if (correctIndex >= next.length) setCorrectIndex(0);
    else if (correctIndex > i) setCorrectIndex(correctIndex - 1);
  }
  async function handleFile(i, file) {
    if (!file) return;
    const localPreview = URL.createObjectURL(file);
    update(i, { previewUrl: localPreview, uploadedUrl: '', uploading: true, error: '' });
    try {
      const { url } = await api.teacher.uploadImage(token, file);
      update(i, { uploadedUrl: url, uploading: false });
    } catch (err) {
      update(i, { uploading: false, error: err.message || 'Tải ảnh lên thất bại' });
    }
  }
  return (
    <div className="field">
      <label className="label">Các lựa chọn ảnh (chọn nút tròn ở lựa chọn đúng)</label>
      {options.map((opt, i) => (
        <div key={i} className="card-sm mb-8" style={{ border: '1px solid var(--border)' }}>
          <div className="flex gap-8" style={{ alignItems: 'center' }}>
            <input type="radio" name="correctImageOption" checked={correctIndex === i} onChange={() => setCorrectIndex(i)} />
            {(opt.uploadedUrl || opt.previewUrl) && (
              <img
                src={opt.uploadedUrl || opt.previewUrl}
                alt=""
                style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }}
              />
            )}
            <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
              {opt.uploadedUrl ? 'Đổi ảnh' : 'Chọn ảnh'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                style={{ display: 'none' }}
                onChange={(e) => { handleFile(i, e.target.files?.[0]); e.target.value = ''; }}
              />
            </label>
            <input
              className="input"
              placeholder="Chú thích (tùy chọn)"
              value={opt.text}
              onChange={(e) => update(i, { text: e.target.value })}
              style={{ flex: 1 }}
            />
            {options.length > 2 && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(i)}>✕</button>
            )}
          </div>
          {opt.uploading && <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>Đang tải ảnh lên...</div>}
          {opt.error && <div className="error-text" style={{ fontSize: 12, marginTop: 4 }}>{opt.error}</div>}
        </div>
      ))}
      <button type="button" className="btn btn-outline btn-sm" onClick={add}>+ Thêm lựa chọn</button>
    </div>
  );
}
