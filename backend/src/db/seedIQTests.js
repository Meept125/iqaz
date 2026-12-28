// Seed script: bổ sung đề Test IQ cho các nhóm tuổi còn thiếu (section 11, UC-07).
// Trước khi chạy script này, chỉ có duy nhất 1 đề (age_band '6-10', 18 câu).
// Script này thêm đề cho '2-5', '11-14', '15-17', '18+' để khớp đủ bảng nhóm tuổi
// hiển thị ở trang Test IQ (frontend AssessmentListPage.jsx AGE_GROUPS).
// Idempotent: chạy lại lần 2 sẽ tự bỏ qua nếu đã có đề cho band đó.
const { get } = require('../db');
const admin = require('../services/admin');

const SYSTEM_ACTOR = null;

// ---------- PRNG helpers (deterministic, không phụ thuộc Math.random) ----------
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}
function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = randInt(rng, 0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function numDistractors(rng, correct, spread, n, allowNegative) {
  const s = Math.max(1, Math.round(spread));
  const set = new Set([correct]);
  const out = [];
  let guard = 0;
  while (out.length < n && guard < 80) {
    guard += 1;
    const delta = randInt(rng, -s, s);
    if (delta === 0) continue;
    const val = correct + delta;
    if (!allowNegative && val < 0) continue;
    if (set.has(val)) continue;
    set.add(val);
    out.push(val);
  }
  let filler = correct + s + 1;
  while (out.length < n) {
    if (!set.has(filler)) {
      out.push(filler);
      set.add(filler);
    }
    filler += 1;
  }
  return out;
}

/** Xây một câu hỏi MULTIPLE_CHOICE từ prompt + list option text + đáp án đúng. */
function mc(prompt, optionTexts, correctText, difficulty) {
  const opts = optionTexts.map((t, i) => ({ id: `o${i}`, text: String(t) }));
  const correct = opts.find((o) => o.text === String(correctText));
  if (!correct) throw new Error(`mc(): correctText "${correctText}" không có trong options [${optionTexts.join(', ')}] (prompt: ${prompt})`);
  return {
    type: 'MULTIPLE_CHOICE',
    prompt,
    content: { options: opts },
    answer: { correct_option_ids: [correct.id] },
    difficulty: difficulty || 'MEDIUM',
    maxScore: 1,
  };
}

// ---------- NUMERICAL ----------
function genNumerical(rng, band) {
  if (band === '2-5') {
    const a = randInt(rng, 1, 3);
    const b = randInt(rng, 1, Math.min(3, 5 - a));
    const correct = a + b;
    const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, 2, 3, false)]).map(String);
    return mc(`${a} + ${b} = ?`, opts, String(correct), 'EASY');
  }

  if (band === '11-14') {
    const kind = randInt(rng, 0, 3);
    if (kind === 0) {
      const base = randInt(rng, 1, 10) * 20;
      const p = [10, 20, 25, 50][randInt(rng, 0, 3)];
      const correct = (base * p) / 100;
      const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, 8, 3, false)]).map(String);
      return mc(`${p}% của ${base} là?`, opts, String(correct), 'MEDIUM');
    }
    if (kind === 1) {
      const a = randInt(rng, 2, 9);
      const b = randInt(rng, 2, 9);
      const c = randInt(rng, 2, 5);
      const correct = (a + b) * c;
      const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, 6, 3, false)]).map(String);
      return mc(`(${a} + ${b}) x ${c} = ?`, opts, String(correct), 'MEDIUM');
    }
    if (kind === 2) {
      const denom = [2, 3, 4, 5][randInt(rng, 0, 3)];
      const num = randInt(rng, 1, denom - 1);
      const base = denom * randInt(rng, 2, 10);
      const correct = (base * num) / denom;
      const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, 6, 3, false)]).map(String);
      return mc(`${num}/${denom} của ${base} là?`, opts, String(correct), 'MEDIUM');
    }
    const base = randInt(rng, 2, 6);
    const correct = base * base;
    const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, 10, 3, false)]).map(String);
    return mc(`${base} mũ 2 (${base}²) = ?`, opts, String(correct), 'MEDIUM');
  }

  if (band === '15-17') {
    const kind = randInt(rng, 0, 3);
    if (kind === 0) {
      const x = randInt(rng, -8, 15);
      const p = randInt(rng, 2, 6);
      const q = randInt(rng, -10, 10);
      const r = p * x + q;
      const qSign = q >= 0 ? '+' : '-';
      const correct = x;
      const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, 5, 3, true)]).map(String);
      return mc(`Tìm x: ${p}x ${qSign} ${Math.abs(q)} = ${r}`, opts, String(correct), 'HARD');
    }
    if (kind === 1) {
      const RATIO_TUPLES = [
        [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6],
      ];
      const [ra, rb] = RATIO_TUPLES[randInt(rng, 0, RATIO_TUPLES.length - 1)];
      const k = randInt(rng, 2, 8);
      const given = ra * k;
      const correct = rb * k;
      const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, 6, 3, false)]).map(String);
      return mc(`Tỉ lệ nam:nữ trong một lớp là ${ra}:${rb}. Nếu có ${given} bạn nam thì có bao nhiêu bạn nữ?`, opts, String(correct), 'HARD');
    }
    if (kind === 2) {
      const base = randInt(rng, 1, 10) * 20;
      const p = [10, 20, 25, 50][randInt(rng, 0, 3)];
      const correct = base + (base * p) / 100;
      const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, 10, 3, false)]).map(String);
      return mc(`Một món đồ giá ${base} nghìn đồng, tăng giá ${p}%. Giá mới là bao nhiêu nghìn đồng?`, opts, String(correct), 'HARD');
    }
    const a = randInt(rng, 2, 20);
    const b = randInt(rng, 2, 20);
    const avg = randInt(rng, Math.ceil((a + b) / 3) + 1, Math.ceil((a + b) / 3) + 10);
    const correct = avg * 3 - a - b;
    if (correct < 0) return genNumerical(rng, band); // an toàn: nếu ra âm thì thử lại
    const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, 6, 3, false)]).map(String);
    return mc(`Trung bình cộng của 3 số là ${avg}. Biết hai số đầu là ${a} và ${b}. Số thứ ba là?`, opts, String(correct), 'HARD');
  }

  // band === '18+'
  const kind = randInt(rng, 0, 3);
  if (kind === 0) {
    let r1 = randInt(rng, 1, 9);
    let r2 = randInt(rng, 1, 9);
    while (r2 === r1) r2 = randInt(rng, 1, 9);
    const sum = r1 + r2;
    const prod = r1 * r2;
    const correct = Math.max(r1, r2);
    const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, 4, 3, false)]).map(String);
    return mc(`Phương trình x² - ${sum}x + ${prod} = 0 có nghiệm dương lớn hơn là?`, opts, String(correct), 'HARD');
  }
  if (kind === 1) {
    const WORK_TUPLES = [
      [4, 4, 2], [6, 3, 2], [3, 6, 2], [2, 2, 1], [6, 6, 3], [8, 8, 4], [9, 9, 4.5],
    ];
    const [a, b, ans] = WORK_TUPLES[randInt(rng, 0, WORK_TUPLES.length - 1)];
    const correct = ans;
    const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, 3, 3, false)]).map(String);
    return mc(`Vòi A chảy đầy bể trong ${a} giờ, vòi B chảy đầy bể trong ${b} giờ. Nếu chảy cùng lúc, hai vòi cần bao nhiêu giờ để chảy đầy bể?`, opts, String(correct), 'HARD');
  }
  if (kind === 2) {
    const MIX_TUPLES = [
      [2, 10, 2, 30, 20], [1, 20, 1, 40, 30], [3, 10, 1, 50, 20], [1, 10, 3, 50, 40], [2, 20, 2, 60, 40],
    ];
    const [x, c1, y, c2, ans] = MIX_TUPLES[randInt(rng, 0, MIX_TUPLES.length - 1)];
    const correct = ans;
    const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, 8, 3, false)]).map(String);
    return mc(`Trộn ${x} lít dung dịch nồng độ ${c1}% với ${y} lít dung dịch nồng độ ${c2}%. Nồng độ dung dịch mới là bao nhiêu %?`, opts, String(correct), 'HARD');
  }
  const x = randInt(rng, -10, 20);
  const p = randInt(rng, 2, 8);
  const q = randInt(rng, -15, 15);
  const r = p * x + q;
  const qSign = q >= 0 ? '+' : '-';
  const correct = x;
  const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, 6, 3, true)]).map(String);
  return mc(`Tìm x: ${p}x ${qSign} ${Math.abs(q)} = ${r}`, opts, String(correct), 'HARD');
}

// ---------- LOGIC ----------
function genLogic(rng, band) {
  const kinds = ['arith', 'geom', 'syllogism', 'alt'];
  const pool = band === '11-14' ? ['arith', 'geom', 'syllogism'] : kinds;
  const kind = pool[randInt(rng, 0, pool.length - 1)];

  if (kind === 'arith') {
    const start = randInt(rng, 1, 20);
    const step = randInt(rng, 1, band === '18+' ? 9 : 6) * (rng() < 0.5 && band !== '11-14' ? -1 : 1);
    const terms = [start, start + step, start + 2 * step, start + 3 * step];
    const correct = start + 4 * step;
    const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, Math.max(3, Math.abs(step)), 3, true)]).map(String);
    return mc(`Số tiếp theo trong dãy: ${terms.join(', ')}, ?`, opts, String(correct), band === '11-14' ? 'MEDIUM' : 'HARD');
  }
  if (kind === 'geom') {
    const start = randInt(rng, 1, 4);
    const ratio = band === '18+' ? [2, 3][randInt(rng, 0, 1)] : 2;
    const terms = [start, start * ratio, start * ratio * ratio, start * ratio * ratio * ratio];
    const correct = start * ratio ** 4;
    const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, Math.max(5, Math.round(correct * 0.3)), 3, false)]).map(String);
    return mc(`Số tiếp theo trong dãy: ${terms.join(', ')}, ?`, opts, String(correct), 'HARD');
  }
  if (kind === 'alt') {
    const start = randInt(rng, 1, 15);
    const d1 = randInt(rng, 1, 5);
    const d2 = randInt(rng, 1, 5) * -1;
    const t1 = start;
    const t2 = t1 + d1;
    const t3 = t2 + d2;
    const t4 = t3 + d1;
    const correct = t4 + d2;
    const terms = [t1, t2, t3, t4];
    const opts = shuffle(rng, [correct, ...numDistractors(rng, correct, 4, 3, true)]).map(String);
    return mc(`Số tiếp theo trong dãy: ${terms.join(', ')}, ?`, opts, String(correct), 'HARD');
  }
  // syllogism
  const relations = ['lớn hơn', 'nhỏ hơn', 'nặng hơn', 'nhẹ hơn', 'cao hơn', 'thấp hơn', 'nhiều tuổi hơn', 'ít tuổi hơn'];
  const letters = shuffle(rng, ['A', 'B', 'C', 'D', 'E', 'F']).slice(0, 3);
  const [X, Y, Z] = letters;
  const R = relations[randInt(rng, 0, relations.length - 1)];
  const options = shuffle(rng, [`${X} ${R} ${Z}`, `${Z} ${R} ${X}`, `${X} bằng ${Z}`, 'Không xác định']);
  return mc(`Nếu ${X} ${R} ${Y}, và ${Y} ${R} ${Z}, thì?`, options, `${X} ${R} ${Z}`, band === '11-14' ? 'MEDIUM' : 'HARD');
}

// ---------- MEMORY ----------
const FRUITS = ['Táo', 'Chuối', 'Cam', 'Xoài', 'Nho', 'Dưa hấu'];
const COLORS = ['Xanh', 'Đỏ', 'Vàng', 'Tím', 'Cam', 'Hồng'];
const ANIMALS = ['Hổ', 'Voi', 'Gấu', 'Sói', 'Cáo', 'Nai', 'Dê', 'Ngựa'];
const ORDINALS = ['thứ nhất', 'thứ hai', 'thứ ba', 'thứ tư', 'thứ năm', 'thứ sáu', 'thứ bảy'];

function pickUniqueTokens(rng, pool, n) {
  return shuffle(rng, pool).slice(0, n);
}

function memDistractors(rng, correct, seq, poolFallback, n) {
  const candidates = seq.filter((v) => v !== correct);
  const chosen = shuffle(rng, candidates).slice(0, n);
  if (chosen.length < n) {
    const extra = poolFallback.filter((v) => v !== correct && !seq.includes(v));
    chosen.push(...shuffle(rng, extra).slice(0, n - chosen.length));
  }
  return chosen;
}

function genMemory(rng, band) {
  if (band === '2-5') {
    const seq = pickUniqueTokens(rng, FRUITS, 3);
    const labels = [
      ['đầu tiên', seq[0]],
      ['ở giữa', seq[1]],
      ['cuối cùng', seq[2]],
    ];
    const [posLabel, correct] = labels[randInt(rng, 0, labels.length - 1)];
    const opts = shuffle(rng, [correct, ...memDistractors(rng, correct, seq, FRUITS, 3)]);
    return mc(`Ghi nhớ dãy: ${seq.join('-')}. Quả ở vị trí "${posLabel}" là?`, opts, correct, 'EASY');
  }
  if (band === '11-14') {
    const n = randInt(rng, 4, 5);
    const seq = pickUniqueTokens(rng, COLORS, n);
    const pos = randInt(rng, 1, n);
    const correct = seq[pos - 1];
    const opts = shuffle(rng, [correct, ...memDistractors(rng, correct, seq, COLORS, 3)]);
    return mc(`Ghi nhớ dãy màu: ${seq.join('-')}. Màu ở vị trí ${ORDINALS[pos - 1]} là?`, opts, correct, 'MEDIUM');
  }
  if (band === '15-17') {
    const n = randInt(rng, 5, 6);
    const seq = pickUniqueTokens(rng, ANIMALS, n);
    const idx = randInt(rng, 1, n - 2); // đảm bảo có cả trước và sau
    const dir = rng() < 0.5 ? 'sau' : 'trước';
    const correct = dir === 'sau' ? seq[idx + 1] : seq[idx - 1];
    const opts = shuffle(rng, [correct, ...memDistractors(rng, correct, seq, ANIMALS, 3)]);
    return mc(`Ghi nhớ dãy: ${seq.join('-')}. Con vật đứng ngay ${dir} "${seq[idx]}" là?`, opts, correct, 'HARD');
  }
  // 18+
  const n = randInt(rng, 6, 7);
  const seq = pickUniqueTokens(rng, [...ANIMALS, ...FRUITS], n);
  const pos = randInt(rng, 1, n);
  const correct = seq[n - pos];
  const opts = shuffle(rng, [correct, ...memDistractors(rng, correct, seq, [...ANIMALS, ...FRUITS], 3)]);
  return mc(`Ghi nhớ dãy: ${seq.join('-')}. Nếu đọc ngược dãy này, phần tử ở vị trí ${ORDINALS[pos - 1]} là?`, opts, correct, 'HARD');
}

// ---------- VISUAL (mô tả bằng văn bản, không dùng ảnh thật) ----------
const SHAPES = ['Tròn', 'Vuông', 'Tam giác', 'Ngôi sao', 'Trái tim', 'Lục giác'];
const SHAPE_COLORS = ['đỏ', 'xanh', 'vàng', 'tím', 'cam', 'hồng'];
const SIZES = ['to', 'nhỏ'];

function genVisual(rng, band) {
  const hard = band === '15-17' || band === '18+';
  const shape = SHAPES[randInt(rng, 0, SHAPES.length - 1)];
  const color = SHAPE_COLORS[randInt(rng, 0, SHAPE_COLORS.length - 1)];
  const size = hard ? SIZES[randInt(rng, 0, 1)] : null;
  const label = (s, c, sz) => (sz ? `${sz} ${s} ${c}` : `${s} ${c}`);
  const sameLabel = label(shape, color, size);

  let diffShape = shape;
  let diffColor = color;
  let diffSize = size;
  const attr = hard ? randInt(rng, 0, 2) : randInt(rng, 0, 1);
  if (attr === 0) {
    do {
      diffShape = SHAPES[randInt(rng, 0, SHAPES.length - 1)];
    } while (diffShape === shape);
  } else if (attr === 1) {
    do {
      diffColor = SHAPE_COLORS[randInt(rng, 0, SHAPE_COLORS.length - 1)];
    } while (diffColor === color);
  } else {
    diffSize = size === 'to' ? 'nhỏ' : 'to';
  }
  const diffLabel = label(diffShape, diffColor, diffSize);

  const options = shuffle(rng, [`${sameLabel} (1)`, `${sameLabel} (2)`, `${sameLabel} (3)`, diffLabel]);
  const difficulty = band === '2-5' ? 'EASY' : hard ? 'HARD' : 'MEDIUM';
  return mc('Hình nào khác với các hình còn lại?', options, diffLabel, difficulty);
}

// ---------- VERBAL (soạn sẵn theo từng nhóm tuổi) ----------
const VERBAL_BANK = {
  '2-5': [
    () => mc('Từ nào không cùng nhóm: Chó, Mèo, Bàn, Gà', ['Chó', 'Mèo', 'Bàn', 'Gà'], 'Bàn', 'EASY'),
    () => mc('Từ trái nghĩa với "To" là?', ['Nhỏ', 'Cao', 'Dài', 'Nặng'], 'Nhỏ', 'EASY'),
    () => mc('Từ nào là một loại trái cây: Ghế, Chuối, Xe, Bàn', ['Ghế', 'Chuối', 'Xe', 'Bàn'], 'Chuối', 'EASY'),
  ],
  '11-14': [
    () => mc('Từ nào không cùng nhóm với các từ còn lại: Nóng, Lạnh, Ấm, Bàn', ['Nóng', 'Lạnh', 'Ấm', 'Bàn'], 'Bàn', 'MEDIUM'),
    () => mc('Từ trái nghĩa với "Chăm chỉ" là?', ['Lười biếng', 'Thông minh', 'Nhanh nhẹn', 'Vui vẻ'], 'Lười biếng', 'MEDIUM'),
    () => mc('Từ đồng nghĩa với "Vui vẻ" là?', ['Hạnh phúc', 'Buồn bã', 'Tức giận', 'Sợ hãi'], 'Hạnh phúc', 'MEDIUM'),
    () => mc('Từ nào không cùng nhóm: Sông, Hồ, Biển, Núi', ['Sông', 'Hồ', 'Biển', 'Núi'], 'Núi', 'MEDIUM'),
    () => mc('Từ nào mang nghĩa "rất lớn"?', ['Khổng lồ', 'Tí hon', 'Nhỏ bé', 'Vừa phải'], 'Khổng lồ', 'MEDIUM'),
  ],
  '15-17': [
    () => mc('Chọn từ có nghĩa gần nhất với "Kiên nhẫn"', ['Nhẫn nại', 'Nóng vội', 'Hấp tấp', 'Chán nản'], 'Nhẫn nại', 'HARD'),
    () => mc('"Khiêm tốn" trái nghĩa với từ nào?', ['Kiêu ngạo', 'Thật thà', 'Rộng lượng', 'Cẩn thận'], 'Kiêu ngạo', 'HARD'),
    () => mc('"Bác sĩ" liên quan đến "Bệnh viện" giống như "Giáo viên" liên quan đến?', ['Trường học', 'Bệnh nhân', 'Sách vở', 'Bệnh án'], 'Trường học', 'HARD'),
    () => mc('Từ nào không cùng nhóm: Trung thực, Dũng cảm, Ích kỷ, Nhân hậu', ['Trung thực', 'Dũng cảm', 'Ích kỷ', 'Nhân hậu'], 'Ích kỷ', 'HARD'),
    () => mc('"Mâu thuẫn" gần nghĩa nhất với từ nào?', ['Xung đột', 'Hòa hợp', 'Đồng ý', 'Thống nhất'], 'Xung đột', 'HARD'),
    () => mc('"Chìa khóa" mở "Ổ khóa" giống như "Mật khẩu" mở?', ['Tài khoản', 'Cửa sổ', 'Hộp thư giấy', 'Ví tiền'], 'Tài khoản', 'HARD'),
  ],
  '18+': [
    () => mc('Từ nào gần nghĩa nhất với "Nghịch lý"?', ['Điều mâu thuẫn nhưng có thể đúng', 'Điều hiển nhiên', 'Điều sai hoàn toàn', 'Điều dễ hiểu'], 'Điều mâu thuẫn nhưng có thể đúng', 'HARD'),
    () => mc('"Khách quan" trái nghĩa với từ nào?', ['Chủ quan', 'Công bằng', 'Chính xác', 'Rõ ràng'], 'Chủ quan', 'HARD'),
    () => mc('"Tác giả" viết "Cuốn sách" giống như "Nhạc sĩ" sáng tác?', ['Bản nhạc', 'Nhạc cụ', 'Sân khấu', 'Khán giả'], 'Bản nhạc', 'HARD'),
    () => mc('Từ nào không cùng nhóm: Súc tích, Ngắn gọn, Cô đọng, Dài dòng', ['Súc tích', 'Ngắn gọn', 'Cô đọng', 'Dài dòng'], 'Dài dòng', 'HARD'),
    () => mc('"Bảo thủ" gần nghĩa nhất với từ nào?', ['Cố chấp, khó thay đổi', 'Cởi mở, dễ tiếp thu', 'Sáng tạo', 'Linh hoạt'], 'Cố chấp, khó thay đổi', 'HARD'),
    () => mc('"Hạt giống" phát triển thành "Cây" giống như "Ấu trùng" phát triển thành?', ['Con trưởng thành (ví dụ: bướm)', 'Trứng', 'Tổ', 'Kén mãi mãi'], 'Con trưởng thành (ví dụ: bướm)', 'HARD'),
    () => mc('"Hoài nghi" trái nghĩa với từ nào?', ['Tin tưởng', 'Nghi ngờ', 'Do dự', 'Cẩn trọng'], 'Tin tưởng', 'HARD'),
  ],
};

// ---------- SPATIAL (soạn sẵn theo từng nhóm tuổi, '2-5' không dùng dimension này) ----------
const SPATIAL_BANK = {
  '11-14': [
    () => mc('Nếu quay một hình chữ nhật 180 độ, hình dạng của nó có thay đổi không?', ['Có', 'Không'], 'Không', 'MEDIUM'),
    () => mc('Một chiếc đồng hồ chỉ 3 giờ. Nhìn trong gương, kim đồng hồ trông như đang chỉ mấy giờ?', ['3 giờ', '9 giờ', '6 giờ', '12 giờ'], '9 giờ', 'MEDIUM'),
    () => mc('Bạn đứng quay mặt về hướng Bắc, sau đó quay phải 90 độ. Bạn đang quay mặt về hướng nào?', ['Bắc', 'Nam', 'Đông', 'Tây'], 'Đông', 'MEDIUM'),
    () => mc('Một hình lập phương có bao nhiêu mặt?', ['4', '6', '8', '12'], '6', 'MEDIUM'),
    () => mc('Gấp một tờ giấy hình vuông làm đôi theo đường chéo, ta được hình gì?', ['Hình tam giác', 'Hình chữ nhật', 'Hình tròn', 'Hình ngũ giác'], 'Hình tam giác', 'MEDIUM'),
  ],
  '15-17': [
    () => mc('Bạn quay mặt về hướng Đông, quay trái 90 độ, rồi quay trái thêm 90 độ nữa. Bạn đang quay mặt về hướng nào?', ['Bắc', 'Nam', 'Đông', 'Tây'], 'Tây', 'HARD'),
    () => mc('Một khối lập phương được sơn đỏ toàn bộ mặt ngoài rồi cắt thành 27 khối nhỏ bằng nhau (3x3x3). Có bao nhiêu khối nhỏ có đúng 2 mặt sơn đỏ?', ['8', '12', '6', '27'], '12', 'HARD'),
    () => mc('Nhìn chữ "b" qua gương, chữ đó trông giống chữ gì?', ['b', 'd', 'p', 'q'], 'd', 'HARD'),
    () => mc('Một hình vuông được xoay 45 độ sẽ trông giống hình gì?', ['Hình thoi (kim cương)', 'Hình tròn', 'Hình tam giác', 'Vẫn là hình vuông ở vị trí cũ'], 'Hình thoi (kim cương)', 'HARD'),
    () => mc('Nếu gấp một hình khai triển (lưới) gồm 6 hình vuông nối theo hình chữ thập, ta được khối gì?', ['Hình lập phương', 'Hình chóp', 'Hình cầu', 'Hình trụ'], 'Hình lập phương', 'HARD'),
    () => mc('Bạn đi thẳng về hướng Nam 10m, rẽ trái, đi thẳng 10m, rẽ trái, đi thẳng 10m. Bạn đang ở vị trí nào so với điểm xuất phát?', ['10m về hướng Đông', '10m về hướng Tây', '20m về hướng Nam', 'Quay lại đúng điểm xuất phát'], '10m về hướng Đông', 'HARD'),
  ],
  '18+': [
    () => mc('Một khối lập phương 3x3x3 sơn đỏ toàn bộ mặt ngoài rồi cắt nhỏ thành 27 khối 1x1x1. Có bao nhiêu khối không có mặt nào bị sơn?', ['0', '1', '6', '8'], '1', 'HARD'),
    () => mc('Một hình tam giác đều được xoay 120 độ quanh tâm của nó. Hình dạng của nó có thay đổi so với ban đầu không?', ['Có', 'Không'], 'Không', 'HARD'),
    () => mc('Bạn đứng quay mặt hướng Tây, quay phải 45 độ hai lần liên tiếp (tổng 90 độ). Bạn đang quay mặt hướng nào?', ['Bắc', 'Nam', 'Đông', 'Tây'], 'Bắc', 'HARD'),
    () => mc('Một khối hộp chữ nhật kích thước 3x3x4 (đơn vị) được sơn đỏ toàn bộ mặt ngoài rồi cắt thành các khối lập phương 1x1x1. Có bao nhiêu khối có đúng 1 mặt sơn đỏ?', ['10', '8', '16', '2'], '10', 'HARD'),
    () => mc('Một hình ngũ giác đều (5 cạnh bằng nhau) có bao nhiêu trục đối xứng?', ['5', '4', '3', '10'], '5', 'HARD'),
    () => mc('Bạn gấp đôi một tờ giấy 3 lần liên tiếp (luôn gấp qua cùng một góc) rồi cắt góc đó. Khi mở ra, tờ giấy có tối đa bao nhiêu lỗ ở góc này?', ['8', '3', '6', '4'], '8', 'HARD'),
  ],
};

// ---------- Cấu hình số câu mỗi dimension theo từng nhóm tuổi ----------
const PLAN = {
  '2-5': { title: 'Bài đánh giá Tư duy - Mầm non (4-5 tuổi)', total: 12, dims: { VERBAL: 3, VISUAL: 3, MEMORY: 3, NUMERICAL: 3 } },
  '11-14': { title: 'Bài đánh giá Tư duy - THCS (11-14 tuổi)', total: 30, dims: { LOGIC: 5, VERBAL: 5, VISUAL: 5, MEMORY: 5, SPATIAL: 5, NUMERICAL: 5 } },
  '15-17': { title: 'Bài đánh giá Tư duy - THPT (15-17 tuổi)', total: 35, dims: { LOGIC: 6, VERBAL: 6, VISUAL: 6, MEMORY: 5, SPATIAL: 6, NUMERICAL: 6 } },
  '18+': { title: 'Bài đánh giá Tư duy - Người trưởng thành (18+ tuổi)', total: 40, dims: { LOGIC: 7, VERBAL: 7, VISUAL: 7, MEMORY: 6, SPATIAL: 6, NUMERICAL: 7 } },
};

function buildQuestionsForDim(rng, band, dim, count) {
  const out = [];
  if (dim === 'NUMERICAL') for (let i = 0; i < count; i += 1) out.push(genNumerical(rng, band));
  else if (dim === 'LOGIC') for (let i = 0; i < count; i += 1) out.push(genLogic(rng, band));
  else if (dim === 'MEMORY') for (let i = 0; i < count; i += 1) out.push(genMemory(rng, band));
  else if (dim === 'VISUAL') for (let i = 0; i < count; i += 1) out.push(genVisual(rng, band));
  else if (dim === 'VERBAL') {
    const bank = shuffle(rng, VERBAL_BANK[band]);
    for (let i = 0; i < count; i += 1) out.push(bank[i % bank.length]());
  } else if (dim === 'SPATIAL') {
    const bank = shuffle(rng, SPATIAL_BANK[band]);
    for (let i = 0; i < count; i += 1) out.push(bank[i % bank.length]());
  }
  return out;
}

function seedOneBand(band, seed) {
  const plan = PLAN[band];
  const rng = mulberry32(seed);

  const assessment = admin.createAssessmentTest(SYSTEM_ACTOR, {
    ageBand: band,
    version: 1,
    title: plan.title,
    status: 'DRAFT',
    totalQuestions: plan.total,
  });

  let orderNo = 0;
  Object.entries(plan.dims).forEach(([dim, count]) => {
    const items = buildQuestionsForDim(rng, band, dim, count);
    items.forEach((qd) => {
      const q = admin.createQuestion(SYSTEM_ACTOR, { ...qd, orderNo });
      admin.publishQuestion(SYSTEM_ACTOR, q.id);
      admin.addAssessmentQuestion(SYSTEM_ACTOR, assessment.id, q.id, orderNo, { [dim]: 1 });
      orderNo += 1;
    });
  });

  admin.publishAssessmentTest(SYSTEM_ACTOR, assessment.id);
  console.log(`Đề Test IQ nhóm tuổi ${band}: đã tạo ${orderNo} câu hỏi.`);
  return orderNo;
}

function main() {
  const bandsToSeed = ['2-5', '11-14', '15-17', '18+'];
  const already = get(
    `SELECT id FROM assessment_tests WHERE age_band IN (${bandsToSeed.map(() => '?').join(',')})`,
    bandsToSeed
  );
  if (already) {
    console.log('seedIQTests: đã chạy trước đó (đã tồn tại đề cho ít nhất 1 nhóm tuổi), bỏ qua.');
    return;
  }

  let total = 0;
  const seeds = { '2-5': 1001, '11-14': 1002, '15-17': 1003, '18+': 1004 };
  bandsToSeed.forEach((band) => {
    total += seedOneBand(band, seeds[band]);
  });
  console.log(`Hoàn tất: ${bandsToSeed.length} đề Test IQ mới, tổng ${total} câu hỏi.`);
}

main();
