// Bổ sung "đề" luyện tập cho Lớp 1-5: mỗi lớp (1..5) x mỗi môn (Toán, Tiếng Việt, Tiếng Anh)
// có khoảng 10 đề, mỗi đề là một Lesson với 1 Exercise gồm ~4 câu hỏi. Nội dung được lưu vào
// một World riêng ("Luyện đề theo lớp") để không đụng tới nội dung demo có sẵn trong seed.js.
// Chạy 1 lần: node src/db/seedGradeContent.js (idempotent - bỏ qua nếu đã chạy rồi).
const { get, run } = require('../db');
const { id } = require('../utils/id');
const admin = require('../services/admin');

const SYSTEM_ACTOR = null;

// ---------- RNG (mulberry32) để nội dung sinh ra ổn định, đa dạng giữa các đề ----------
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}
function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Question builders ----------
function buildMC(prompt, correctValue, distractorPool, rng, opts = {}) {
  const correctText = String(correctValue);
  const wrongs = shuffle(rng, [...new Set(distractorPool.map(String))].filter((v) => v !== correctText)).slice(0, 3);
  const optionValues = shuffle(rng, [correctText, ...wrongs]);
  const options = optionValues.map((v, i) => ({ id: `o${i}`, text: v }));
  const correctId = options.find((o) => o.text === correctText).id;
  return {
    type: 'MULTIPLE_CHOICE',
    prompt,
    content: { options },
    answer: { correct_option_ids: [correctId] },
    difficulty: opts.difficulty || 'EASY',
    maxScore: 1,
  };
}
function buildFillBlank(prompt, correctValue, opts = {}) {
  return {
    type: 'FILL_BLANK',
    prompt,
    content: { blanks: [{ id: 'b1' }] },
    answer: { accepted_answers: [[String(correctValue)]], case_sensitive: false },
    difficulty: opts.difficulty || 'EASY',
    maxScore: 1,
    hintText: opts.hint,
  };
}
function buildMatching(prompt, leftItems, rightItems, pairs) {
  return {
    type: 'MATCHING',
    prompt,
    content: { left_items: leftItems, right_items: rightItems },
    answer: { pairs },
    difficulty: 'MEDIUM',
    maxScore: pairs.length,
  };
}

// ================================================================================
// TOÁN: các "kind" sinh câu hỏi theo chủ đề, mỗi kind trả {promptMC, promptFill, correct, pool}
// promptFill = null nghĩa là chủ đề đó không phù hợp dạng điền số (dùng toàn MULTIPLE_CHOICE).
// ================================================================================
function kAdd(rng, max) {
  const a = randInt(rng, 1, max - 1);
  const b = randInt(rng, 1, max - a);
  const correct = a + b;
  const pool = [correct - 1, correct + 1, correct - 2, correct + 2, correct - 3].filter((v) => v >= 0);
  return { promptMC: `${a} + ${b} = ?`, promptFill: `Điền số còn thiếu: ${a} + ${b} = ___`, correct, pool };
}
function kSub(rng, max) {
  const a = randInt(rng, 2, max);
  const b = randInt(rng, 1, a - 1);
  const correct = a - b;
  const pool = [correct - 1, correct + 1, correct - 2, correct + 2, correct + 3].filter((v) => v >= 0);
  return { promptMC: `${a} - ${b} = ?`, promptFill: `Điền số còn thiếu: ${a} - ${b} = ___`, correct, pool };
}
function kMulTable(rng, table) {
  const b = randInt(rng, 1, 10);
  const correct = table * b;
  const pool = [correct - table, correct + table, correct - 2 * table, correct + 2 * table, correct + 1].filter((v) => v >= 0);
  return { promptMC: `${table} x ${b} = ?`, promptFill: `Điền số còn thiếu: ${table} x ${b} = ___`, correct, pool };
}
function kDivTable(rng, table) {
  const b = randInt(rng, 1, 10);
  const product = table * b;
  const correct = b;
  const pool = [b - 1, b + 1, b - 2, b + 2, b + 3].filter((v) => v >= 1);
  return { promptMC: `${product} : ${table} = ?`, promptFill: `Điền số còn thiếu: ${product} : ${table} = ___`, correct, pool };
}
function kCompare(rng, max) {
  const a = randInt(rng, 1, max);
  let b = randInt(rng, 1, max);
  while (b === a) b = randInt(rng, 1, max);
  const correct = a > b ? '>' : '<';
  return { promptMC: `Điền dấu thích hợp: ${a} ___ ${b}`, promptFill: null, correct, pool: ['>', '<', '='].filter((s) => s !== correct) };
}
function kMulMultiDigit(rng, digits) {
  const [lo, hi] = digits === 3 ? [100, 300] : [10, 99];
  const a = randInt(rng, lo, hi);
  const b = randInt(rng, 2, 9);
  const correct = a * b;
  const pool = [correct - b, correct + b, correct - 2 * b, correct + 10, correct - 10].filter((v) => v > 0);
  return { promptMC: `${a} x ${b} = ?`, promptFill: `Điền số còn thiếu: ${a} x ${b} = ___`, correct, pool };
}
function kDivMultiDigit(rng) {
  const b = randInt(rng, 2, 9);
  const quotient = randInt(rng, 10, 99);
  const a = b * quotient;
  const correct = quotient;
  const pool = [correct - 1, correct + 1, correct - 2, correct + 2, correct + 10].filter((v) => v > 0);
  return { promptMC: `${a} : ${b} = ?`, promptFill: `Điền số còn thiếu: ${a} : ${b} = ___`, correct, pool };
}
function kPerimeterRect(rng) {
  const l = randInt(rng, 4, 15);
  const w = randInt(rng, 2, l - 1);
  const correct = 2 * (l + w);
  const pool = [correct - 2, correct + 2, correct - 4, correct + 4, correct - 1].filter((v) => v > 0);
  return { promptMC: `Hình chữ nhật có chiều dài ${l}cm, chiều rộng ${w}cm. Chu vi là?`, promptFill: `Hình chữ nhật dài ${l}cm, rộng ${w}cm. Chu vi = ___ cm`, correct, pool };
}
function kAreaRect(rng) {
  const l = randInt(rng, 3, 12);
  const w = randInt(rng, 2, 9);
  const correct = l * w;
  const pool = [correct - l, correct + l, correct - w, correct + w, correct + 1].filter((v) => v > 0);
  return { promptMC: `Hình chữ nhật có chiều dài ${l}cm, chiều rộng ${w}cm. Diện tích là?`, promptFill: `Hình chữ nhật dài ${l}cm, rộng ${w}cm. Diện tích = ___ cm²`, correct, pool };
}
function kAreaSquare(rng) {
  const side = randInt(rng, 3, 15);
  const correct = side * side;
  const pool = [correct - side, correct + side, correct - 2 * side, correct + 1].filter((v) => v > 0);
  return { promptMC: `Hình vuông có cạnh ${side}cm. Diện tích là?`, promptFill: `Hình vuông cạnh ${side}cm. Diện tích = ___ cm²`, correct, pool };
}
function kTriangleArea(rng) {
  const base = randInt(rng, 4, 20);
  const height = 2 * randInt(rng, 1, 6);
  const correct = (base * height) / 2;
  const pool = [correct + base / 2, correct - base / 2, correct + height, correct - height].map((v) => Math.round(v)).filter((v) => v > 0);
  return { promptMC: `Tam giác có đáy ${base}cm, chiều cao ${height}cm. Diện tích là?`, promptFill: `Tam giác đáy ${base}cm, cao ${height}cm. Diện tích = ___ cm²`, correct, pool };
}
function kFracCompareSameDenom(rng) {
  const denom = randInt(rng, 4, 12);
  const n1 = randInt(rng, 1, denom - 1);
  let n2 = randInt(rng, 1, denom - 1);
  while (n2 === n1) n2 = randInt(rng, 1, denom - 1);
  const correct = n1 > n2 ? `${n1}/${denom} > ${n2}/${denom}` : `${n1}/${denom} < ${n2}/${denom}`;
  const flipped = n1 > n2 ? `${n1}/${denom} < ${n2}/${denom}` : `${n1}/${denom} > ${n2}/${denom}`;
  const equalOpt = `${n1}/${denom} = ${n2}/${denom}`;
  return { promptMC: `So sánh hai phân số ${n1}/${denom} và ${n2}/${denom}. Chọn đáp án đúng:`, promptFill: null, correct, pool: [flipped, equalOpt] };
}
function kFracAddSameDenom(rng) {
  const denom = randInt(rng, 5, 12);
  const n1 = randInt(rng, 1, denom - 2);
  const n2 = randInt(rng, 1, denom - 1 - n1);
  const sum = n1 + n2;
  const correct = `${sum}/${denom}`;
  const pool = [`${sum + 1}/${denom}`, `${Math.max(sum - 1, 0)}/${denom}`, `${n1}/${denom + n2}`, `${sum}/${denom + 1}`];
  return { promptMC: `${n1}/${denom} + ${n2}/${denom} = ?`, promptFill: `Điền kết quả: ${n1}/${denom} + ${n2}/${denom} = ___`, correct, pool };
}
function kFracSubSameDenom(rng) {
  const denom = randInt(rng, 5, 12);
  const n1 = randInt(rng, 2, denom - 1);
  const n2 = randInt(rng, 1, n1 - 1);
  const diff = n1 - n2;
  const correct = `${diff}/${denom}`;
  const pool = [`${diff + 1}/${denom}`, `${diff - 1 >= 0 ? diff - 1 : diff + 2}/${denom}`, `${n1}/${denom - 1}`, `${diff}/${denom + 1}`];
  return { promptMC: `${n1}/${denom} - ${n2}/${denom} = ?`, promptFill: `Điền kết quả: ${n1}/${denom} - ${n2}/${denom} = ___`, correct, pool };
}
function kFracAddDiffDenom(rng) {
  const d1 = randInt(rng, 2, 5);
  const k = randInt(rng, 2, 3);
  const d2 = d1 * k;
  const n1 = randInt(rng, 1, d1 - 1);
  const n2 = randInt(rng, 1, d2 - 1);
  const sumNum = n1 * k + n2;
  const correct = `${sumNum}/${d2}`;
  const pool = [`${sumNum + 1}/${d2}`, `${Math.max(sumNum - 1, 0)}/${d2}`, `${n1 + n2}/${d2}`, `${sumNum}/${d2 + 1}`];
  return { promptMC: `${n1}/${d1} + ${n2}/${d2} = ?`, promptFill: `Điền kết quả (mẫu số chung ${d2}): ${n1}/${d1} + ${n2}/${d2} = ___`, correct, pool };
}
function kFracSubDiffDenom(rng) {
  const d1 = randInt(rng, 2, 5);
  const k = randInt(rng, 2, 3);
  const d2 = d1 * k;
  const n1big = randInt(rng, 1, d1 - 1);
  const n1 = n1big * k;
  let n2 = randInt(rng, 1, d2 - 1);
  if (n2 >= n1) n2 = Math.max(1, n1 - 1);
  const diff = n1 - n2;
  const correct = `${diff}/${d2}`;
  const pool = [`${diff + 1}/${d2}`, `${Math.max(diff - 1, 0)}/${d2}`, `${n1}/${d2 + 1}`, `${diff}/${d1}`];
  return { promptMC: `${n1big}/${d1} - ${n2}/${d2} = ?`, promptFill: `Điền kết quả (mẫu số chung ${d2}): ${n1big}/${d1} - ${n2}/${d2} = ___`, correct, pool };
}
function kFracMul(rng) {
  const n1 = randInt(rng, 1, 5);
  const d1 = randInt(rng, n1 + 1, 8);
  const n2 = randInt(rng, 1, 5);
  const d2 = randInt(rng, n2 + 1, 8);
  const numProd = n1 * n2;
  const denomProd = d1 * d2;
  const correct = `${numProd}/${denomProd}`;
  const pool = [`${numProd + 1}/${denomProd}`, `${numProd}/${denomProd + 1}`, `${n1 + n2}/${d1 + d2}`, `${numProd > 0 ? numProd - 1 : numProd + 2}/${denomProd}`];
  return { promptMC: `${n1}/${d1} x ${n2}/${d2} = ?`, promptFill: `Điền kết quả: ${n1}/${d1} x ${n2}/${d2} = ___`, correct, pool };
}
function kFracDivByInt(rng) {
  const n1 = randInt(rng, 1, 5);
  const d1 = randInt(rng, n1 + 1, 6);
  const k = randInt(rng, 2, 4);
  const correct = `${n1}/${d1 * k}`;
  const pool = [`${n1}/${d1 * k + 1}`, `${n1 * k}/${d1}`, `${n1}/${d1 + k}`, `${n1 + 1}/${d1 * k}`];
  return { promptMC: `${n1}/${d1} : ${k} = ?`, promptFill: `Điền kết quả: ${n1}/${d1} : ${k} = ___`, correct, pool };
}
function kDecimalAdd(rng) {
  const a = (randInt(rng, 10, 990) / 10).toFixed(1);
  const b = (randInt(rng, 10, 990) / 10).toFixed(1);
  const correct = (parseFloat(a) + parseFloat(b)).toFixed(1);
  const pool = [(+correct + 0.1).toFixed(1), (+correct - 0.1).toFixed(1), (+correct + 1).toFixed(1), (+correct - 1).toFixed(1)].filter((v) => +v >= 0);
  return { promptMC: `${a} + ${b} = ?`, promptFill: `Điền kết quả: ${a} + ${b} = ___`, correct, pool };
}
function kDecimalSub(rng) {
  let a = randInt(rng, 50, 990) / 10;
  let b = randInt(rng, 10, Math.max(10, Math.floor(a * 10) - 10)) / 10;
  if (b > a) [a, b] = [b, a];
  const correct = (a - b).toFixed(1);
  const pool = [(+correct + 0.1).toFixed(1), (+correct - 0.1).toFixed(1), (+correct + 1).toFixed(1)].filter((v) => +v >= 0);
  return { promptMC: `${a.toFixed(1)} - ${b.toFixed(1)} = ?`, promptFill: `Điền kết quả: ${a.toFixed(1)} - ${b.toFixed(1)} = ___`, correct, pool };
}
function kDecimalMul(rng) {
  const a = (randInt(rng, 10, 99) / 10).toFixed(1);
  const b = randInt(rng, 2, 5);
  const correct = (parseFloat(a) * b).toFixed(1);
  const pool = [(+correct + 0.1).toFixed(1), (+correct - 0.1).toFixed(1), (+correct + b).toFixed(1)].filter((v) => +v >= 0);
  return { promptMC: `${a} x ${b} = ?`, promptFill: `Điền kết quả: ${a} x ${b} = ___`, correct, pool };
}
function kPercent(rng) {
  const percents = [10, 20, 25, 50, 75];
  const p = percents[randInt(rng, 0, percents.length - 1)];
  const bases = [20, 40, 60, 80, 100, 200];
  const base = bases[randInt(rng, 0, bases.length - 1)];
  const correct = Math.round((base * p) / 100);
  const pool = [correct + Math.round(base * 0.05) + 1, correct - Math.round(base * 0.05) - 1, correct + 2, correct - 2].filter((v) => v >= 0);
  return { promptMC: `${p}% của ${base} là bao nhiêu?`, promptFill: `Điền kết quả: ${p}% của ${base} = ___`, correct, pool };
}
function kAverage(rng) {
  const a = randInt(rng, 1, 20);
  const b = randInt(rng, 1, 20);
  let c = randInt(rng, 1, 20);
  const rem = (a + b + c) % 3;
  if (rem !== 0) c += 3 - rem;
  const correct = (a + b + c) / 3;
  const pool = [correct - 1, correct + 1, correct - 2, correct + 2].filter((v) => v > 0);
  return { promptMC: `Trung bình cộng của ba số ${a}, ${b}, ${c} là?`, promptFill: `Điền kết quả: Trung bình cộng của ${a}, ${b}, ${c} = ___`, correct, pool };
}
function kWordProblem(rng) {
  const templates = [
    (a, b) => ({ text: `Một cửa hàng có ${a} quyển vở, đã bán ${b} quyển. Hỏi cửa hàng còn lại bao nhiêu quyển vở?`, correct: a - b }),
    (a, b) => ({ text: `Lớp 4A có ${a} học sinh, lớp 4B có ${b} học sinh. Hỏi cả hai lớp có bao nhiêu học sinh?`, correct: a + b }),
    (a, b) => ({ text: `Một trại nuôi có ${a} con gà và ${b} con vịt. Hỏi trại có tất cả bao nhiêu con?`, correct: a + b }),
  ];
  const a = randInt(rng, 20, 200);
  const b = randInt(rng, 5, Math.min(a - 1, 150));
  const t = templates[randInt(rng, 0, templates.length - 1)](a, b);
  const pool = [t.correct - 1, t.correct + 1, t.correct - 5, t.correct + 5].filter((v) => v > 0);
  return { promptMC: t.text, promptFill: `${t.text} (Điền số)`, correct: t.correct, pool };
}

function buildMathQuestions(rng, kindFn, args, includeFill) {
  const qs = [];
  const n = includeFill ? 3 : 4;
  for (let i = 0; i < n; i++) {
    const g = kindFn(rng, ...args);
    qs.push(buildMC(g.promptMC, g.correct, g.pool, rng));
  }
  if (includeFill) {
    const g = kindFn(rng, ...args);
    qs.push(buildFillBlank(g.promptFill, g.correct));
  }
  return qs;
}

const MATH_PLAN = {
  1: [
    ['Đề 1: Cộng trong phạm vi 10', kAdd, [10], true],
    ['Đề 2: Cộng trong phạm vi 10', kAdd, [10], true],
    ['Đề 3: Cộng trong phạm vi 10', kAdd, [10], true],
    ['Đề 4: Trừ trong phạm vi 10', kSub, [10], true],
    ['Đề 5: Trừ trong phạm vi 10', kSub, [10], true],
    ['Đề 6: Trừ trong phạm vi 10', kSub, [10], true],
    ['Đề 7: Cộng trong phạm vi 20', kAdd, [20], true],
    ['Đề 8: Trừ trong phạm vi 20', kSub, [20], true],
    ['Đề 9: So sánh số trong phạm vi 20', kCompare, [20], false],
    ['Đề 10: So sánh số trong phạm vi 20', kCompare, [20], false],
  ],
  2: [
    ['Đề 1: Cộng có nhớ trong phạm vi 100', kAdd, [100], true],
    ['Đề 2: Cộng có nhớ trong phạm vi 100', kAdd, [100], true],
    ['Đề 3: Trừ có nhớ trong phạm vi 100', kSub, [100], true],
    ['Đề 4: Trừ có nhớ trong phạm vi 100', kSub, [100], true],
    ['Đề 5: Bảng nhân 2', kMulTable, [2], true],
    ['Đề 6: Bảng nhân 3', kMulTable, [3], true],
    ['Đề 7: Bảng nhân 4', kMulTable, [4], true],
    ['Đề 8: Bảng nhân 5', kMulTable, [5], true],
    ['Đề 9: Bảng chia 2', kDivTable, [2], true],
    ['Đề 10: Bảng chia 5', kDivTable, [5], true],
  ],
  3: [
    ['Đề 1: Cộng trong phạm vi 1000', kAdd, [1000], true],
    ['Đề 2: Trừ trong phạm vi 1000', kSub, [1000], true],
    ['Đề 3: Bảng nhân 6', kMulTable, [6], true],
    ['Đề 4: Bảng nhân 7', kMulTable, [7], true],
    ['Đề 5: Bảng nhân 8', kMulTable, [8], true],
    ['Đề 6: Bảng nhân 9', kMulTable, [9], true],
    ['Đề 7: Bảng chia 6', kDivTable, [6], true],
    ['Đề 8: Bảng chia 7', kDivTable, [7], true],
    ['Đề 9: Chu vi hình chữ nhật', kPerimeterRect, [], true],
    ['Đề 10: Diện tích hình chữ nhật', kAreaRect, [], true],
  ],
  4: [
    ['Đề 1: Nhân số có 2 chữ số với số có 1 chữ số', kMulMultiDigit, [2], true],
    ['Đề 2: Nhân số có 3 chữ số với số có 1 chữ số', kMulMultiDigit, [3], true],
    ['Đề 3: Chia số có nhiều chữ số cho số có 1 chữ số', kDivMultiDigit, [], true],
    ['Đề 4: Chia số có nhiều chữ số cho số có 1 chữ số', kDivMultiDigit, [], true],
    ['Đề 5: So sánh phân số cùng mẫu số', kFracCompareSameDenom, [], false],
    ['Đề 6: So sánh phân số cùng mẫu số', kFracCompareSameDenom, [], false],
    ['Đề 7: Cộng phân số cùng mẫu số', kFracAddSameDenom, [], true],
    ['Đề 8: Trừ phân số cùng mẫu số', kFracSubSameDenom, [], true],
    ['Đề 9: Diện tích hình vuông', kAreaSquare, [], true],
    ['Đề 10: Bài toán có lời văn', kWordProblem, [], true],
  ],
  5: [
    ['Đề 1: Cộng phân số khác mẫu số', kFracAddDiffDenom, [], true],
    ['Đề 2: Trừ phân số khác mẫu số', kFracSubDiffDenom, [], true],
    ['Đề 3: Nhân phân số', kFracMul, [], true],
    ['Đề 4: Chia phân số cho số tự nhiên', kFracDivByInt, [], true],
    ['Đề 5: Cộng số thập phân', kDecimalAdd, [], true],
    ['Đề 6: Trừ số thập phân', kDecimalSub, [], true],
    ['Đề 7: Nhân số thập phân với số tự nhiên', kDecimalMul, [], true],
    ['Đề 8: Tỉ số phần trăm cơ bản', kPercent, [], true],
    ['Đề 9: Diện tích hình tam giác', kTriangleArea, [], true],
    ['Đề 10: Trung bình cộng', kAverage, [], true],
  ],
};

// ================================================================================
// TIẾNG VIỆT: ngân hàng từ vựng theo lớp, mỗi từ sinh 4 câu hỏi (3 MC + 1 FILL_BLANK)
// ================================================================================
const VIET_BANK = {
  1: [
    ['mèo', 'Danh từ', 'chó', null, 'Con ___ kêu meo meo.', 'một loài vật nuôi hay bắt chuột'],
    ['chó', 'Danh từ', 'mèo', null, 'Con ___ sủa gâu gâu.', 'một loài vật nuôi trung thành, hay sủa'],
    ['bàn', 'Danh từ', 'ghế', null, 'Em ngồi học ở cái ___.', 'đồ vật để đặt sách vở lên học bài'],
    ['ghế', 'Danh từ', 'bàn', null, 'Em ngồi trên chiếc ___.', 'đồ vật để ngồi'],
    ['to', 'Tính từ', 'lớn', 'nhỏ', 'Con voi rất ___.', 'có kích thước lớn'],
    ['nhỏ', 'Tính từ', 'bé', 'to', 'Con kiến rất ___.', 'có kích thước bé'],
    ['cao', 'Tính từ', 'lớn', 'thấp', 'Cây cau rất ___.', 'có chiều cao lớn'],
    ['thấp', 'Tính từ', 'lùn', 'cao', 'Bàn học của em khá ___.', 'có chiều cao nhỏ'],
    ['đỏ', 'Tính từ', 'hồng', null, 'Lá cờ Việt Nam màu ___.', 'màu như quả cà chua chín'],
    ['xanh', 'Tính từ', 'lam', null, 'Bầu trời màu ___.', 'màu như lá cây'],
  ],
  2: [
    ['trường', 'Danh từ', 'lớp', null, 'Em đi đến ___ mỗi sáng.', 'nơi các bạn nhỏ đến học'],
    ['sách', 'Danh từ', 'vở', null, 'Em đọc ___ mỗi tối.', 'vật dùng để đọc, chứa nhiều trang chữ'],
    ['chăm chỉ', 'Tính từ', 'cần cù', 'lười biếng', 'Bạn Lan học rất ___.', 'chịu khó, hay làm việc'],
    ['lười biếng', 'Tính từ', 'chậm chạp', 'chăm chỉ', 'Không nên ___ khi làm bài tập.', 'không thích làm việc, hay trốn tránh'],
    ['vui vẻ', 'Tính từ', 'hạnh phúc', 'buồn bã', 'Cả lớp rất ___ khi được nghỉ học.', 'cảm thấy thích thú, dễ chịu'],
    ['buồn bã', 'Tính từ', 'thất vọng', 'vui vẻ', 'Em cảm thấy ___ khi làm mất đồ chơi.', 'cảm thấy không vui'],
    ['sạch sẽ', 'Tính từ', 'gọn gàng', 'bẩn thỉu', 'Bàn học của em luôn ___.', 'không có bụi bẩn'],
    ['nhanh', 'Tính từ', 'mau', 'chậm', 'Bạn Hùng chạy rất ___.', 'mất ít thời gian để làm điều gì đó'],
    ['dài', 'Tính từ', 'xa', 'ngắn', 'Con đường đến trường khá ___.', 'có chiều dài lớn'],
    ['giúp đỡ', 'Động từ', 'chia sẻ', null, 'Em luôn ___ bạn khi bạn gặp khó khăn.', 'làm điều tốt cho người khác khi họ cần'],
  ],
  3: [
    ['long lanh', 'Tính từ', 'lấp lánh', null, 'Những giọt sương ___ trên lá.', 'sáng và trong, phản chiếu ánh sáng đẹp mắt'],
    ['rì rào', 'Tính từ', 'xào xạc', null, 'Tiếng sóng biển ___ suốt đêm.', 'âm thanh nhẹ nhàng, liên tục'],
    ['thông minh', 'Tính từ', 'sáng dạ', 'chậm hiểu', 'Bạn An rất ___, học gì cũng nhanh hiểu.', 'có khả năng hiểu và học nhanh'],
    ['cần cù', 'Tính từ', 'siêng năng', 'lười nhác', 'Bác nông dân làm việc rất ___.', 'chăm chỉ, chịu khó làm việc'],
    ['dũng cảm', 'Tính từ', 'gan dạ', 'nhút nhát', 'Chú bộ đội rất ___ khi cứu người.', 'không sợ nguy hiểm, dám làm việc khó'],
    ['hiền lành', 'Tính từ', 'nhân hậu', 'hung dữ', 'Bà em có tính tình rất ___.', 'tốt bụng, dễ mến, không làm hại ai'],
    ['ngoan ngoãn', 'Tính từ', 'lễ phép', 'nghịch ngợm', 'Em bé rất ___, luôn nghe lời bố mẹ.', 'biết vâng lời, cư xử tốt'],
    ['tươi tốt', 'Tính từ', 'xanh mướt', 'héo úa', 'Vườn rau nhà em rất ___.', 'cây cối phát triển khỏe mạnh, xanh đẹp'],
    ['rực rỡ', 'Tính từ', 'sặc sỡ', 'nhợt nhạt', 'Những bông hoa nở ___ trong nắng.', 'có màu sắc tươi sáng, nổi bật'],
    ['mênh mông', 'Tính từ', 'bao la', 'chật hẹp', 'Cánh đồng lúa trải dài ___.', 'rộng lớn, không có giới hạn'],
  ],
  4: [
    ['quê hương', 'Danh từ', 'Tổ quốc', null, 'Em rất yêu ___ của mình.', 'nơi mình sinh ra và lớn lên'],
    ['đoàn kết', 'Động từ', 'hợp tác', 'chia rẽ', 'Cả lớp cùng ___ để giành chiến thắng.', 'cùng nhau chung sức làm việc'],
    ['yêu thương', 'Động từ', 'quý mến', 'ghét bỏ', 'Bố mẹ luôn ___ con cái.', 'có tình cảm tốt đẹp, quan tâm đến ai đó'],
    ['kiên trì', 'Tính từ', 'bền bỉ', 'nản chí', 'Em luôn ___ luyện tập dù gặp khó khăn.', 'cố gắng làm việc đến cùng, không bỏ cuộc'],
    ['sáng tạo', 'Tính từ', 'độc đáo', 'rập khuôn', 'Bạn Minh có nhiều ý tưởng rất ___.', 'nghĩ ra điều mới mẻ, khác biệt'],
    ['trung thực', 'Tính từ', 'thật thà', 'dối trá', 'Là học sinh, em cần ___ trong thi cử.', 'nói và làm đúng sự thật'],
    ['khiêm tốn', 'Tính từ', 'nhún nhường', 'kiêu ngạo', 'Dù học giỏi, bạn ấy vẫn rất ___.', 'không tự cao, không khoe khoang'],
    ['tự tin', 'Tính từ', 'mạnh dạn', 'rụt rè', 'Em ___ khi phát biểu trước lớp.', 'tin vào khả năng của bản thân'],
    ['biết ơn', 'Động từ', 'cảm kích', 'vô ơn', 'Em luôn ___ thầy cô đã dạy dỗ mình.', 'ghi nhớ và trân trọng công ơn của người khác'],
    ['lễ phép', 'Tính từ', 'kính trọng', 'hỗn láo', 'Em luôn ___ với người lớn tuổi.', 'cư xử đúng mực, tôn trọng người khác'],
  ],
  5: [
    ['kiên nhẫn', 'Tính từ', 'nhẫn nại', 'nóng vội', 'Em cần ___ khi giải bài toán khó.', 'chịu khó chờ đợi, không vội vàng'],
    ['sáng suốt', 'Tính từ', 'minh mẫn', 'mù quáng', 'Người lãnh đạo cần ___ khi ra quyết định.', 'suy nghĩ đúng đắn, nhìn nhận vấn đề rõ ràng'],
    ['nhân hậu', 'Tính từ', 'nhân từ', 'độc ác', 'Bà tiên trong truyện cổ tích rất ___.', 'có lòng tốt, thương yêu người khác'],
    ['quả cảm', 'Tính từ', 'anh dũng', 'hèn nhát', 'Người lính ___ xông pha nơi chiến trường.', 'rất dũng cảm, không sợ nguy hiểm'],
    ['cần mẫn', 'Tính từ', 'chuyên cần', 'biếng nhác', 'Đàn kiến làm việc rất ___.', 'chăm chỉ, đều đặn làm việc'],
    ['tận tụy', 'Tính từ', 'hết lòng', 'thờ ơ', 'Cô giáo luôn ___ với học sinh của mình.', 'hết lòng, hết sức vì công việc hoặc người khác'],
    ['khiêm nhường', 'Tính từ', 'khiêm tốn', 'kiêu căng', 'Nhà bác học vẫn giữ thái độ ___ dù rất nổi tiếng.', 'không tự đề cao mình, biết nhường nhịn'],
    ['độ lượng', 'Tính từ', 'bao dung', 'hẹp hòi', 'Người ___ luôn sẵn sàng tha thứ cho người khác.', 'rộng lượng, dễ tha thứ cho lỗi lầm của người khác'],
    ['chính trực', 'Tính từ', 'ngay thẳng', 'gian dối', 'Vị quan ___ không nhận hối lộ.', 'ngay thẳng, sống theo lẽ phải'],
    ['vị tha', 'Tính từ', 'hi sinh', 'ích kỷ', 'Người mẹ luôn ___, hi sinh vì con cái.', 'nghĩ đến người khác nhiều hơn bản thân mình'],
  ],
};

function buildVietQuestions(rng, entry, bank) {
  const [word, wordType, related, antonym, blank, meaning] = entry;
  const otherWords = bank.filter((e) => e[0] !== word).map((e) => e[0]);
  const otherMeanings = bank.filter((e) => e[0] !== word).map((e) => e[5]);
  const qs = [];
  qs.push(buildMC(`'${word}' là loại từ nào?`, wordType, ['Danh từ', 'Động từ', 'Tính từ'], rng));
  qs.push(buildMC(`Từ nào có nghĩa gần với '${word}' nhất trong các từ sau?`, related, shuffle(rng, otherWords).slice(0, 4), rng));
  qs.push(buildFillBlank(`Điền từ còn thiếu vào câu sau: ${blank}`, word, { hint: meaning }));
  qs.push(buildMC(`'${word}' có nghĩa là gì?`, meaning, shuffle(rng, otherMeanings).slice(0, 3), rng, { difficulty: 'MEDIUM' }));
  return qs;
}

// ================================================================================
// TIẾNG ANH: ngân hàng từ vựng theo lớp, mỗi từ sinh 3 câu (2 MC + 1 FILL) + 1 MATCHING/đề
// ================================================================================
const ENG_BANK = {
  1: [
    ['cat', 'con mèo', 'This is a ___.'],
    ['dog', 'con chó', 'The ___ is barking.'],
    ['red', 'màu đỏ', 'The apple is ___.'],
    ['blue', 'màu xanh dương', 'The sky is ___.'],
    ['one', 'số 1', 'I have ___ apple.'],
    ['two', 'số 2', 'She has ___ dogs.'],
    ['mom', 'mẹ', 'My ___ cooks dinner.'],
    ['dad', 'bố', 'My ___ drives a car.'],
    ['big', 'to, lớn', 'The elephant is ___.'],
    ['small', 'nhỏ', 'The ant is ___.'],
  ],
  2: [
    ['apple', 'quả táo', 'I eat an ___ every day.'],
    ['banana', 'quả chuối', 'The monkey likes ___.'],
    ['book', 'quyển sách', 'I read a ___.'],
    ['pen', 'cây bút', 'I write with a ___.'],
    ['Monday', 'thứ Hai', 'School starts on ___.'],
    ['teacher', 'giáo viên', 'My ___ is kind.'],
    ['student', 'học sinh', 'I am a ___.'],
    ['orange', 'quả cam', 'I like to eat ___.'],
    ['bag', 'cặp sách', 'I carry my ___ to school.'],
    ['friend', 'bạn bè', 'She is my best ___.'],
  ],
  3: [
    ['head', 'cái đầu', 'I wash my ___.'],
    ['hand', 'bàn tay', 'I clap my ___.'],
    ['sunny', 'trời nắng', 'Today is ___.'],
    ['rainy', 'trời mưa', "I bring an umbrella when it's ___."],
    ['run', 'chạy', 'I like to ___ in the park.'],
    ['jump', 'nhảy', 'The rabbit can ___ high.'],
    ['eat', 'ăn', 'We ___ lunch at noon.'],
    ['sleep', 'ngủ', 'I ___ at nine o\'clock.'],
    ['cold', 'lạnh', 'Winter is ___.'],
    ['hot', 'nóng', 'Summer is ___.'],
  ],
  4: [
    ['doctor', 'bác sĩ', 'The ___ helps sick people.'],
    ['farmer', 'nông dân', 'The ___ grows rice.'],
    ['hospital', 'bệnh viện', 'We go to the ___ when we are sick.'],
    ['market', 'chợ', 'Mom buys food at the ___.'],
    ['happy', 'vui vẻ', 'I feel ___ today.'],
    ['sad', 'buồn', 'She looks ___.'],
    ['strong', 'khỏe mạnh, mạnh mẽ', 'The elephant is very ___.'],
    ['nurse', 'y tá', 'The ___ works at the hospital.'],
    ['library', 'thư viện', 'I borrow books from the ___.'],
    ['tall', 'cao', 'The building is very ___.'],
  ],
  5: [
    ['yesterday', 'hôm qua', 'I went to school ___.'],
    ['tomorrow', 'ngày mai', 'We will have a test ___.'],
    ['always', 'luôn luôn', 'She ___ helps her friends.'],
    ['never', 'không bao giờ', 'He ___ tells a lie.'],
    ['easy', 'dễ', 'This lesson is ___.'],
    ['difficult', 'khó', 'Math can be ___.'],
    ['early', 'sớm', 'I wake up ___ every morning.'],
    ['fast', 'nhanh', 'The car is very ___.'],
    ['clean', 'sạch', 'Keep your room ___.'],
    ['brave', 'dũng cảm', 'The firefighter is very ___.'],
  ],
};

function buildEngQuestionsForWord(rng, entry, bank) {
  const [word, meaning, sentence] = entry;
  const otherWords = bank.filter((e) => e[0] !== word).map((e) => e[0]);
  const otherMeanings = bank.filter((e) => e[0] !== word).map((e) => e[1]);
  const qs = [];
  qs.push(buildMC(`'${word}' có nghĩa là gì?`, meaning, shuffle(rng, otherMeanings).slice(0, 3), rng));
  qs.push(buildMC(`Từ tiếng Anh của '${meaning}' là gì?`, word, shuffle(rng, otherWords).slice(0, 3), rng));
  qs.push(buildFillBlank(`Complete the sentence: ${sentence}`, word, { hint: meaning }));
  return qs;
}
function buildEngMatching(rng, threeEntries) {
  const left = threeEntries.map((e, i) => ({ id: `l${i}`, text: e[0] }));
  const right = shuffle(rng, threeEntries.map((e, i) => ({ id: `r${i}`, text: e[1] })));
  const pairs = threeEntries.map((e, i) => ({ left_id: `l${i}`, right_id: right.find((r) => r.text === e[1]).id }));
  return buildMatching('Match the English word with its Vietnamese meaning', left, right, pairs);
}

// ---------- Orchestration ----------
function createLessonWithQuestions(courseId, title, orderNo, questions, skillIds) {
  const lesson = admin.createLesson(SYSTEM_ACTOR, {
    courseId,
    title,
    objective: `Luyện tập: ${title}`,
    minPassScore: 60,
    orderNo,
  });
  const exercise = admin.createExercise(SYSTEM_ACTOR, { lessonId: lesson.id, title, mode: 'PRACTICE', orderNo: 1 });
  questions.forEach((q, i) => {
    const created = admin.createQuestion(SYSTEM_ACTOR, { exerciseId: exercise.id, orderNo: i + 1, skillIds: skillIds || [], ...q });
    admin.publishQuestion(SYSTEM_ACTOR, created.id);
  });
  admin.publishLesson(SYSTEM_ACTOR, lesson.id);
  return lesson;
}

function main() {
  if (get("SELECT id FROM worlds WHERE name = 'Luyện đề theo lớp'")) {
    console.log('seedGradeContent: đã chạy trước đó, bỏ qua.');
    return;
  }

  const skillMathMul = admin.createSkill(SYSTEM_ACTOR, { code: 'MATH_MUL', name: 'Phép nhân' });
  const skillMathDiv = admin.createSkill(SYSTEM_ACTOR, { code: 'MATH_DIV', name: 'Phép chia' });
  const skillMathFraction = admin.createSkill(SYSTEM_ACTOR, { code: 'MATH_FRACTION', name: 'Phân số' });
  const skillMathDecimal = admin.createSkill(SYSTEM_ACTOR, { code: 'MATH_DECIMAL', name: 'Số thập phân' });
  const skillMathGeometry = admin.createSkill(SYSTEM_ACTOR, { code: 'MATH_GEOMETRY', name: 'Hình học' });
  const skillMathWord = admin.createSkill(SYSTEM_ACTOR, { code: 'MATH_WORD', name: 'Toán có lời văn' });
  const skillMathBasic = get("SELECT id FROM skills WHERE code = 'MATH_ADD'") || admin.createSkill(SYSTEM_ACTOR, { code: 'MATH_ADD', name: 'Phép cộng' });
  const skillMathSub = get("SELECT id FROM skills WHERE code = 'MATH_SUB'") || admin.createSkill(SYSTEM_ACTOR, { code: 'MATH_SUB', name: 'Phép trừ' });
  const skillVocab = get("SELECT id FROM skills WHERE code = 'VN_VOCAB'") || admin.createSkill(SYSTEM_ACTOR, { code: 'VN_VOCAB', name: 'Từ vựng Tiếng Việt' });
  const skillEngVocab = get("SELECT id FROM skills WHERE code = 'EN_VOCAB'") || admin.createSkill(SYSTEM_ACTOR, { code: 'EN_VOCAB', name: 'Từ vựng Tiếng Anh' });

  function mathSkillsFor(kindFn) {
    if ([kMulTable, kMulMultiDigit].includes(kindFn)) return [skillMathMul.id];
    if ([kDivTable, kDivMultiDigit].includes(kindFn)) return [skillMathDiv.id];
    if ([kFracCompareSameDenom, kFracAddSameDenom, kFracSubSameDenom, kFracAddDiffDenom, kFracSubDiffDenom, kFracMul, kFracDivByInt].includes(kindFn)) return [skillMathFraction.id];
    if ([kDecimalAdd, kDecimalSub, kDecimalMul, kPercent].includes(kindFn)) return [skillMathDecimal.id];
    if ([kPerimeterRect, kAreaRect, kAreaSquare, kTriangleArea].includes(kindFn)) return [skillMathGeometry.id];
    if ([kWordProblem, kAverage].includes(kindFn)) return [skillMathWord.id];
    if (kindFn === kAdd) return [skillMathBasic.id];
    if (kindFn === kSub) return [skillMathSub.id];
    return [];
  }

  const world = admin.createWorld(SYSTEM_ACTOR, { name: 'Luyện đề theo lớp', icon: '📝', orderNo: 2, ageMin: 6, ageMax: 11 });

  let totalLessons = 0;
  let totalQuestions = 0;

  for (let grade = 1; grade <= 5; grade += 1) {
    // ---- Toán ----
    const mathSubject = admin.createSubject(SYSTEM_ACTOR, { worldId: world.id, name: 'Toán', gradeFrom: grade, gradeTo: grade, orderNo: grade * 10 + 1 });
    const mathCourse = admin.createCourse(SYSTEM_ACTOR, { subjectId: mathSubject.id, title: `Toán lớp ${grade} - Luyện đề`, orderNo: 1 });
    const rngMath = mulberry32(1000 + grade);
    MATH_PLAN[grade].forEach(([title, kindFn, args, includeFill], idx) => {
      const questions = buildMathQuestions(rngMath, kindFn, args, includeFill);
      createLessonWithQuestions(mathCourse.id, title, idx + 1, questions, mathSkillsFor(kindFn));
      totalLessons += 1;
      totalQuestions += questions.length;
    });

    // ---- Tiếng Việt ----
    const vietSubject = admin.createSubject(SYSTEM_ACTOR, { worldId: world.id, name: 'Tiếng Việt', gradeFrom: grade, gradeTo: grade, orderNo: grade * 10 + 2 });
    const vietCourse = admin.createCourse(SYSTEM_ACTOR, { subjectId: vietSubject.id, title: `Tiếng Việt lớp ${grade} - Luyện đề`, orderNo: 1 });
    const rngViet = mulberry32(2000 + grade);
    const vietBank = VIET_BANK[grade];
    vietBank.forEach((entry, idx) => {
      const questions = buildVietQuestions(rngViet, entry, vietBank);
      createLessonWithQuestions(vietCourse.id, `Đề ${idx + 1}: Luyện từ '${entry[0]}'`, idx + 1, questions, [skillVocab.id]);
      totalLessons += 1;
      totalQuestions += questions.length;
    });

    // ---- Tiếng Anh ----
    const engSubject = admin.createSubject(SYSTEM_ACTOR, { worldId: world.id, name: 'Tiếng Anh', gradeFrom: grade, gradeTo: grade, orderNo: grade * 10 + 3 });
    const engCourse = admin.createCourse(SYSTEM_ACTOR, { subjectId: engSubject.id, title: `Tiếng Anh lớp ${grade} - Luyện đề`, orderNo: 1 });
    const rngEng = mulberry32(3000 + grade);
    const engBank = ENG_BANK[grade];
    engBank.forEach((entry, idx) => {
      const wordQs = buildEngQuestionsForWord(rngEng, entry, engBank);
      const nextTwo = [engBank[(idx + 1) % engBank.length], engBank[(idx + 2) % engBank.length]];
      const matchQ = buildEngMatching(rngEng, [entry, ...nextTwo]);
      const questions = [...wordQs, matchQ];
      createLessonWithQuestions(engCourse.id, `Đề ${idx + 1}: Luyện từ '${entry[0]}'`, idx + 1, questions, [skillEngVocab.id]);
      totalLessons += 1;
      totalQuestions += questions.length;
    });

    console.log(`Lớp ${grade}: đã tạo đề Toán / Tiếng Việt / Tiếng Anh.`);
  }

  console.log(`Hoàn tất: ${totalLessons} đề (lessons), ${totalQuestions} câu hỏi.`);
}

main();
