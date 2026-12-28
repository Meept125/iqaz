// IQ Assessment / Ho so tu duy (UC-07, section 11, BR-IQ-*).
// Explicitly NOT a diagnostic tool (BR-IQ-02) - internal dimension scores only,
// no percentile/normalized IQ score unless a real norm dataset exists (BR-IQ-03, none in this MVP).
const { get, all, run } = require('../db');
const { id } = require('../utils/id');
const ApiError = require('../utils/ApiError');
const questions = require('./questions');

const MIN_QUESTIONS_PER_DIMENSION = 3;

const DIMENSION_LABELS = [
  { max: 49, label: 'Đang phát triển' },
  { max: 69, label: 'Khá ổn' },
  { max: 84, label: 'Tốt' },
  { max: 100, label: 'Nổi bật' },
];
function labelForScore(score) {
  return DIMENSION_LABELS.find((b) => score <= b.max)?.label || 'Đang phát triển';
}

/** Maps a child's age/grade to one of the SRS age bands (11.1). */
function computeAgeBand(child) {
  const age = child.birth_year ? new Date().getFullYear() - child.birth_year : null;
  if (age != null) {
    if (age <= 5) return '2-5';
    if (age <= 10) return '6-10';
    if (age <= 14) return '11-14';
    if (age <= 17) return '15-17';
    return '18+';
  }
  if (child.grade != null && child.grade >= 1 && child.grade <= 5) return '6-10';
  return '6-10';
}

/**
 * Trả về TẤT CẢ đề Test IQ đã publish, không chỉ đề khớp với nhóm tuổi mà hệ thống tự
 * tính cho trẻ (computeAgeBand). Trang chọn Test IQ (AssessmentListPage) cho phép bé/phụ
 * huynh tự chọn 1 trong nhiều nhóm tuổi hiển thị sẵn trên bảng, nên danh sách trả về ở đây
 * cần bao phủ mọi age_band để việc chọn đó khớp được với đề tương ứng.
 */
function listAssessmentsForChild(childId) {
  // Giữ nguyên việc đọc child_profiles để xác thực childId tồn tại (và dùng computeAgeBand
  // ở nơi khác nếu cần gợi ý nhóm tuổi mặc định), nhưng không dùng để lọc danh sách nữa.
  get('SELECT * FROM child_profiles WHERE id = ?', [childId]);
  return all(`SELECT id, title, age_band, version, total_questions FROM assessment_tests WHERE status = 'PUBLISHED' ORDER BY age_band ASC`);
}

function startAssessmentAttempt(childId, assessmentId) {
  const assessment = get('SELECT * FROM assessment_tests WHERE id = ?', [assessmentId]);
  if (!assessment || assessment.status !== 'PUBLISHED') throw ApiError.notFound('Assessment not found');

  const existing = get(
    `SELECT * FROM assessment_attempts WHERE child_id = ? AND assessment_id = ? AND status = 'IN_PROGRESS' ORDER BY started_at DESC LIMIT 1`,
    [childId, assessmentId]
  );
  if (existing) return { attempt: existing, resumed: true };

  const attemptId = id('iqa');
  run(
    `INSERT INTO assessment_attempts (id, child_id, assessment_id, version, status) VALUES (?,?,?,?, 'IN_PROGRESS')`,
    [attemptId, childId, assessmentId, assessment.version]
  );
  const attempt = get('SELECT * FROM assessment_attempts WHERE id = ?', [attemptId]);
  return { attempt, resumed: false };
}

function assertOwnership(attempt, childId) {
  if (!attempt) throw ApiError.notFound('Assessment attempt not found');
  if (attempt.child_id !== childId) throw ApiError.forbidden('Attempt does not belong to this child');
}

function getNextAssessmentQuestion(childId, attemptId) {
  const attempt = get('SELECT * FROM assessment_attempts WHERE id = ?', [attemptId]);
  assertOwnership(attempt, childId);
  const items = all(
    `SELECT aq.question_id, aq.order_no FROM assessment_questions aq WHERE aq.assessment_id = ? ORDER BY aq.order_no ASC`,
    [attempt.assessment_id]
  );
  const answered = new Set(
    all('SELECT question_id FROM assessment_answers WHERE assessment_attempt_id = ?', [attemptId]).map((r) => r.question_id)
  );
  const total = items.length;
  const answeredCount = items.filter((i) => answered.has(i.question_id)).length;
  const next = items.find((i) => !answered.has(i.question_id));
  if (!next) return { done: true, progress: { answered: answeredCount, total } };
  const question = get('SELECT * FROM questions WHERE id = ?', [next.question_id]);
  return { done: false, progress: { answered: answeredCount, total }, question: questions.sanitizeQuestionForClient(question) };
}

function saveAssessmentAnswer(childId, attemptId, questionId, answer) {
  const attempt = get('SELECT * FROM assessment_attempts WHERE id = ?', [attemptId]);
  assertOwnership(attempt, childId);
  if (attempt.status !== 'IN_PROGRESS') throw ApiError.conflict('Assessment attempt is not in progress');

  const belongs = get('SELECT 1 FROM assessment_questions WHERE assessment_id = ? AND question_id = ?', [
    attempt.assessment_id,
    questionId,
  ]);
  if (!belongs) throw ApiError.badRequest('INVALID_QUESTION', 'Question not part of this assessment');

  const question = get('SELECT * FROM questions WHERE id = ?', [questionId]);
  const graded = questions.gradeAnswer(question, answer);

  const existing = get('SELECT id FROM assessment_answers WHERE assessment_attempt_id = ? AND question_id = ?', [
    attemptId,
    questionId,
  ]);
  if (existing) {
    run(`UPDATE assessment_answers SET answer_json=?, is_correct=?, updated_at=datetime('now') WHERE id = ?`, [
      JSON.stringify(answer),
      graded.isCorrect ? 1 : 0,
      existing.id,
    ]);
  } else {
    run(
      `INSERT INTO assessment_answers (id, assessment_attempt_id, question_id, answer_json, is_correct) VALUES (?,?,?,?,?)`,
      [id('iqans'), attemptId, questionId, JSON.stringify(answer), graded.isCorrect ? 1 : 0]
    );
  }
  return { saved: true };
}

/** Idempotent (like lesson attempts): resubmitting a COMPLETED attempt returns the stored profile. */
function submitAssessmentAttempt(childId, attemptId) {
  const attempt = get('SELECT * FROM assessment_attempts WHERE id = ?', [attemptId]);
  assertOwnership(attempt, childId);
  if (attempt.status === 'COMPLETED') return JSON.parse(attempt.result_json);
  if (attempt.status !== 'IN_PROGRESS') throw ApiError.conflict('Cannot submit from current status');

  const assessmentQuestions = all('SELECT * FROM assessment_questions WHERE assessment_id = ?', [attempt.assessment_id]);
  const answers = all('SELECT * FROM assessment_answers WHERE assessment_attempt_id = ?', [attemptId]);
  const answerByQ = new Map(answers.map((a) => [a.question_id, a]));

  const questionRows = all(
    `SELECT * FROM questions WHERE id IN (${assessmentQuestions.map(() => '?').join(',') || "''"})`,
    assessmentQuestions.map((aq) => aq.question_id)
  );
  const questionById = new Map(questionRows.map((q) => [q.id, q]));

  const earnedByDim = {};
  const possibleByDim = {};
  const countByDim = {};

  assessmentQuestions.forEach((aq) => {
    const weights = JSON.parse(aq.dimension_weights_json);
    const question = questionById.get(aq.question_id);
    const answerRow = answerByQ.get(aq.question_id);
    let fraction = 0;
    if (answerRow && question) {
      const graded = questions.gradeAnswer(question, answerRow.answer_json ? JSON.parse(answerRow.answer_json) : null);
      fraction = question.max_score ? graded.earnedScore / question.max_score : 0;
    }
    Object.entries(weights).forEach(([dim, w]) => {
      earnedByDim[dim] = (earnedByDim[dim] || 0) + fraction * w;
      possibleByDim[dim] = (possibleByDim[dim] || 0) + w;
      countByDim[dim] = (countByDim[dim] || 0) + 1;
    });
  });

  const dimensions = Object.keys(possibleByDim).map((dim) => {
    const enough = countByDim[dim] >= MIN_QUESTIONS_PER_DIMENSION;
    const score = enough && possibleByDim[dim] > 0 ? Math.round((earnedByDim[dim] / possibleByDim[dim]) * 100) : null;
    return {
      dimension: dim,
      score,
      label: score != null ? labelForScore(score) : 'Chưa đủ dữ liệu',
      questionCount: countByDim[dim],
    };
  });

  const result = {
    assessmentId: attempt.assessment_id,
    version: attempt.version,
    dimensions,
    disclaimer:
      'Kết quả là hồ sơ tư duy tham khảo, không phải chẩn đoán y khoa/tâm lý. Không có bộ chuẩn hóa percentile chính thức ở phiên bản này.',
    completedAt: new Date().toISOString(),
  };

  run(
    `UPDATE assessment_attempts SET status='COMPLETED', submitted_at=datetime('now'), completed_at=datetime('now'), result_json=? WHERE id = ?`,
    [JSON.stringify(result), attemptId]
  );

  return result;
}

function getAssessmentResult(childId, attemptId) {
  const attempt = get('SELECT * FROM assessment_attempts WHERE id = ?', [attemptId]);
  assertOwnership(attempt, childId);
  if (attempt.status !== 'COMPLETED') throw ApiError.conflict('Assessment has not been submitted yet');
  return JSON.parse(attempt.result_json);
}

module.exports = {
  computeAgeBand,
  listAssessmentsForChild,
  startAssessmentAttempt,
  getNextAssessmentQuestion,
  saveAssessmentAnswer,
  submitAssessmentAttempt,
  getAssessmentResult,
};
