// Shared helpers to turn teacher-friendly input (plain text fields, or spreadsheet rows)
// into the content_json/answer_json shape the Question Engine backend expects
// (see backend/src/services/questions.js validateQuestionPayload/gradeAnswer).
//
// IMPORTANT on shuffling: neither the Ordering nor Matching question renderer shuffles
// content at render time (frontend/src/components/questions/Ordering.jsx, Matching.jsx just
// render content.items / content.left_items+right_items in array order). So if a teacher
// enters items in their correct order, we must shuffle the *stored* content order ourselves -
// otherwise the question would display already-solved. The answer key stays correct because
// it's id-based, not position-based.

function makeId(prefix, i) {
  return `${prefix}${i + 1}`;
}

export function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Shuffle, but guarantee the result differs from the input order whenever that's possible. */
function shuffleDifferentBy(arr, keyOf) {
  if (arr.length < 2) return [...arr];
  let a = shuffleArray(arr);
  let tries = 0;
  const same = (x) => x.every((v, i) => keyOf(v) === keyOf(arr[i]));
  while (same(a) && tries < 6) {
    a = shuffleArray(arr);
    tries += 1;
  }
  if (same(a)) {
    // last resort: swap the first two so it's provably not in original order
    [a[0], a[1]] = [a[1], a[0]];
  }
  return a;
}

const DIFFICULTY_LABELS = { 'Dễ': 'EASY', 'Trung bình': 'MEDIUM', 'Khó': 'HARD' };
const DIFFICULTY_BY_CODE = { EASY: 'Dễ', MEDIUM: 'Trung bình', HARD: 'Khó' };
export function difficultyLabelToCode(label) {
  return DIFFICULTY_LABELS[String(label || '').trim()] || 'MEDIUM';
}
export function difficultyCodeToLabel(code) {
  return DIFFICULTY_BY_CODE[code] || 'Trung bình';
}

/** options: [{ text, correct }] - exactly one should be correct (the MultipleChoice
 * renderer is single-select only, so multi-correct answers can't actually be graded right). */
export function buildMultipleChoice({ options, correctIndex }) {
  const opts = options
    .map((o, i) => ({ id: makeId('o', i), text: (o.text ?? o).toString().trim() }))
    .filter((o) => o.text);
  if (opts.length < 2) throw new Error('Cần ít nhất 2 lựa chọn');
  const correct = opts[correctIndex];
  if (!correct) throw new Error('Chưa chọn đáp án đúng hợp lệ');
  return {
    content: { options: opts },
    answer: { correct_option_ids: [correct.id] },
  };
}

/** acceptedAnswersText: "8" or "8; tám" (multiple accepted variants, separated by ;) */
export function buildFillBlank({ acceptedAnswersText, caseSensitive }) {
  const variants = acceptedAnswersText
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
  if (variants.length === 0) throw new Error('Cần ít nhất 1 đáp án đúng');
  return {
    content: { blanks: [{ id: 'b1' }] },
    answer: { accepted_answers: [variants], case_sensitive: !!caseSensitive },
  };
}

/** items: string[] entered in the CORRECT order top-to-bottom. */
export function buildOrdering({ items }) {
  const clean = items.map((t) => t.toString().trim()).filter(Boolean);
  if (clean.length < 2) throw new Error('Cần ít nhất 2 mục để sắp xếp');
  const correctOrder = clean.map((text, i) => ({ id: makeId('i', i), text }));
  const displayOrder = shuffleDifferentBy(correctOrder, (x) => x.id);
  return {
    content: { items: displayOrder },
    answer: { ordered_item_ids: correctOrder.map((x) => x.id) },
  };
}

/** pairs: [{ left, right }] already correctly matched with each other. */
export function buildMatching({ pairs }) {
  const clean = pairs
    .map((p) => ({ left: (p.left || '').toString().trim(), right: (p.right || '').toString().trim() }))
    .filter((p) => p.left && p.right);
  if (clean.length < 2) throw new Error('Cần ít nhất 2 cặp để nối');
  const leftItems = clean.map((p, i) => ({ id: makeId('l', i), text: p.left }));
  const rightItemsInOrder = clean.map((p, i) => ({ id: makeId('r', i), text: p.right }));
  const rightItems = shuffleDifferentBy(rightItemsInOrder, (x) => x.id);
  return {
    content: { left_items: leftItems, right_items: rightItems },
    answer: { pairs: leftItems.map((l, i) => ({ left_id: l.id, right_id: rightItemsInOrder[i].id })) },
  };
}

/**
 * word: the correct word/phrase (letters shown to the child are shuffled automatically).
 * hint: for WORD_SCRAMBLE the hint is always visible under the letter tiles (rendered from
 * content.hint by WordScramble.jsx) - unlike other types, it isn't gated behind hint_text/
 * "Xem gợi ý", so it is stored in content, not passed as the question's hintText.
 */
export function buildWordScramble({ word, hint }) {
  const clean = word.toString().trim();
  if (clean.length < 2) throw new Error('Từ đúng cần ít nhất 2 ký tự');
  const letters = shuffleDifferentBy(clean.toUpperCase().split(''), (x) => x);
  const content = { letters };
  if (hint) content.hint = hint;
  return {
    content,
    answer: { normalized_word: clean.toLowerCase() },
  };
}

/** options: [{ imageUrl, text }] - imageUrl phải là URL ảnh đã tải lên (xem api.teacher.uploadImage),
 * text là chú thích tùy chọn hiển thị kèm ảnh. Chỉ hỗ trợ 1 đáp án đúng, giống MULTIPLE_CHOICE
 * (ImageChoice.jsx renderer cũng chỉ chọn 1 option: option_ids: [selected]). */
export function buildImageChoice({ options, correctIndex }) {
  const opts = options
    .map((o, i) => ({ id: makeId('img', i), image_url: (o.imageUrl || '').trim(), text: (o.text || '').trim() }))
    .filter((o) => o.image_url);
  if (opts.length < 2) throw new Error('Cần ít nhất 2 lựa chọn có ảnh đã tải lên xong');
  const correct = opts[correctIndex];
  if (!correct) throw new Error('Chưa chọn đáp án đúng hợp lệ');
  return {
    content: { image_options: opts },
    answer: { correct_option_ids: [correct.id] },
  };
}

/** options: [{ text }] - lựa chọn trả lời bằng CHỮ (giống MULTIPLE_CHOICE), học sinh nghe audioUrl
 * rồi chọn. audioUrl phải là URL âm thanh đã tải lên (xem api.teacher.uploadAudio). Chỉ hỗ trợ 1
 * đáp án đúng (AudioChoice.jsx renderer cũng chỉ chọn 1 option: option_ids: [selected]). */
export function buildAudioChoice({ options, correctIndex, audioUrl }) {
  const opts = options
    .map((o, i) => ({ id: makeId('o', i), text: (o.text ?? o).toString().trim() }))
    .filter((o) => o.text);
  if (opts.length < 2) throw new Error('Cần ít nhất 2 lựa chọn');
  if (!audioUrl) throw new Error('Cần tải lên file âm thanh để học sinh nghe trước khi chọn đáp án');
  const correct = opts[correctIndex];
  if (!correct) throw new Error('Chưa chọn đáp án đúng hợp lệ');
  return {
    content: { audio_url: audioUrl, options: opts },
    answer: { correct_option_ids: [correct.id] },
  };
}

export const TYPE_LABELS = {
  MULTIPLE_CHOICE: 'Trắc nghiệm',
  FILL_BLANK: 'Điền đáp án',
  ORDERING: 'Sắp xếp thứ tự',
  MATCHING: 'Nối cặp',
  WORD_SCRAMBLE: 'Xếp chữ thành từ',
  IMAGE_CHOICE: 'Chọn hình ảnh',
  AUDIO_CHOICE: 'Nghe và chọn đáp án',
};
const LABEL_TO_TYPE = Object.fromEntries(Object.entries(TYPE_LABELS).map(([k, v]) => [v, k]));

/**
 * Parses one flat spreadsheet row (as produced by SheetJS sheet_to_json with header row)
 * into a question payload {type, prompt, content, answer, difficulty, hintText, maxScore}.
 * Column names match the downloadable template (docs/sample-de/mau-de-excel.xlsx).
 * Throws with a Vietnamese message on invalid rows so the caller can report which row failed.
 */
export function questionFromSheetRow(row) {
  const type = LABEL_TO_TYPE[String(row.Loai_cau_hoi || '').trim()];
  if (!type) throw new Error(`Loại câu hỏi không hợp lệ: "${row.Loai_cau_hoi}"`);
  const prompt = String(row.Cau_hoi || '').trim();
  if (!prompt) throw new Error('Thiếu câu hỏi (Cau_hoi)');

  let built;
  switch (type) {
    case 'MULTIPLE_CHOICE': {
      const options = [row.Lua_chon_1, row.Lua_chon_2, row.Lua_chon_3, row.Lua_chon_4]
        .map((t) => (t == null ? '' : String(t).trim()))
        .filter(Boolean);
      const correctIndex = Number(row.Dap_an_dung) - 1;
      built = buildMultipleChoice({ options: options.map((text) => ({ text })), correctIndex });
      break;
    }
    case 'FILL_BLANK':
      built = buildFillBlank({ acceptedAnswersText: String(row.Dap_an_dung || ''), caseSensitive: false });
      break;
    case 'ORDERING': {
      const items = [row.Muc_1, row.Muc_2, row.Muc_3, row.Muc_4, row.Muc_5, row.Muc_6]
        .map((t) => (t == null ? '' : String(t).trim()))
        .filter(Boolean);
      built = buildOrdering({ items });
      break;
    }
    case 'MATCHING': {
      const pairs = [
        { left: row.Ve_trai_1, right: row.Ve_phai_1 },
        { left: row.Ve_trai_2, right: row.Ve_phai_2 },
        { left: row.Ve_trai_3, right: row.Ve_phai_3 },
        { left: row.Ve_trai_4, right: row.Ve_phai_4 },
      ].filter((p) => p.left != null && p.right != null && String(p.left).trim() && String(p.right).trim());
      built = buildMatching({ pairs });
      break;
    }
    case 'WORD_SCRAMBLE':
      built = buildWordScramble({ word: String(row.Dap_an_dung || ''), hint: row.Goi_y ? String(row.Goi_y).trim() : undefined });
      break;
    default:
      throw new Error(`Loại câu hỏi chưa hỗ trợ: ${type}`);
  }

  return {
    type,
    prompt,
    content: built.content,
    answer: built.answer,
    difficulty: difficultyLabelToCode(row.Do_kho),
    maxScore: Number(row.Diem) > 0 ? Number(row.Diem) : 1,
    // WORD_SCRAMBLE's hint lives in content.hint (always visible), not the gated hintText.
    hintText: type !== 'WORD_SCRAMBLE' && row.Goi_y ? String(row.Goi_y).trim() : undefined,
  };
}
