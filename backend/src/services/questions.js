// Question Engine: per-type content/answer schema validation, grading and
// client-safe serialization. Implements BR-QE-01..07.
const ApiError = require('../utils/ApiError');

const QUESTION_TYPES = [
  'MULTIPLE_CHOICE',
  'FILL_BLANK',
  'MATCHING',
  'ORDERING',
  'DRAG_DROP',
  'IMAGE_CHOICE',
  'AUDIO_CHOICE',
  'WORD_SCRAMBLE',
];

/** Never send answer_json to the client (BR-QE-06: server is the source of truth). */
function sanitizeQuestionForClient(question) {
  return {
    id: question.id,
    type: question.type,
    prompt: question.prompt,
    content: JSON.parse(question.content_json),
    difficulty: question.difficulty,
    maxScore: question.max_score,
    hasHint: !!question.hint_text,
    version: question.version,
  };
}

function getHint(question) {
  return question.hint_text || null;
}

/**
 * Validates a question's content_json/answer_json against a minimal per-type
 * schema. Returns an array of human-readable error strings (empty = valid).
 * Used by the admin CMS before create/publish (UC-08 validation step).
 */
function validateQuestionPayload(type, content, answer) {
  const errors = [];
  if (!QUESTION_TYPES.includes(type)) {
    return [`Unknown question type: ${type}`];
  }
  const req = (cond, msg) => {
    if (!cond) errors.push(msg);
  };

  switch (type) {
    case 'MULTIPLE_CHOICE':
    case 'IMAGE_CHOICE':
    case 'AUDIO_CHOICE': {
      const optionsKey = type === 'IMAGE_CHOICE' ? 'image_options' : 'options';
      const options = content?.[optionsKey];
      req(Array.isArray(options) && options.length >= 2, `Cần ít nhất 2 lựa chọn (${optionsKey})`);
      req(
        Array.isArray(options) && options.every((o) => o && typeof o.id === 'string' && (o.text || o.image_url || o.audio_url)),
        'Mỗi option cần id và text/image_url/audio_url'
      );
      req(
        Array.isArray(answer?.correct_option_ids) && answer.correct_option_ids.length >= 1,
        'Cần ít nhất 1 đáp án đúng (correct_option_ids)'
      );
      if (Array.isArray(options) && Array.isArray(answer?.correct_option_ids)) {
        const ids = new Set(options.map((o) => o.id));
        req(answer.correct_option_ids.every((id) => ids.has(id)), 'correct_option_ids phải khớp id trong options');
      }
      break;
    }
    case 'FILL_BLANK': {
      req(Array.isArray(content?.blanks) && content.blanks.length >= 1, 'Cần khai báo blanks[]');
      req(Array.isArray(answer?.accepted_answers) && answer.accepted_answers.length === content?.blanks?.length, 'accepted_answers phải có số phần tử bằng số blanks');
      req(
        answer?.accepted_answers?.every((a) => Array.isArray(a) && a.length >= 1),
        'Mỗi blank cần ít nhất 1 accepted answer'
      );
      break;
    }
    case 'MATCHING': {
      req(Array.isArray(content?.left_items) && content.left_items.length >= 2, 'Cần ít nhất 2 left_items');
      req(Array.isArray(content?.right_items) && content.right_items.length >= 2, 'Cần ít nhất 2 right_items');
      req(Array.isArray(answer?.pairs) && answer.pairs.length >= 1, 'Cần khai báo pairs[] đáp án đúng');
      break;
    }
    case 'ORDERING':
    case 'DRAG_DROP': {
      req(Array.isArray(content?.items) && content.items.length >= 2, 'Cần ít nhất 2 items');
      req(
        Array.isArray(answer?.ordered_item_ids) && answer.ordered_item_ids.length === content?.items?.length,
        'ordered_item_ids phải liệt kê đủ tất cả item theo đúng thứ tự'
      );
      break;
    }
    case 'WORD_SCRAMBLE': {
      req(Array.isArray(content?.letters) && content.letters.length >= 2, 'Cần ít nhất 2 letters/tokens');
      req(typeof answer?.normalized_word === 'string' && answer.normalized_word.length > 0, 'Cần normalized_word đáp án đúng');
      break;
    }
    default:
      errors.push('Loại câu hỏi chưa được hỗ trợ');
  }
  return errors;
}

/**
 * Grades a submitted answer against the server-stored answer_json.
 * Returns { isCorrect, earnedScore, maxScore }. Supports partial credit for
 * MATCHING (BR-QE-04) and optionally ORDERING when content.partial_credit=true (BR-QE-05).
 */
function gradeAnswer(question, submittedAnswer) {
  const answerSpec = JSON.parse(question.answer_json);
  const maxScore = question.max_score;
  const empty = { isCorrect: false, earnedScore: 0, maxScore };
  if (submittedAnswer == null) return empty;

  switch (question.type) {
    case 'MULTIPLE_CHOICE':
    case 'IMAGE_CHOICE':
    case 'AUDIO_CHOICE': {
      const correct = new Set(answerSpec.correct_option_ids || []);
      const submitted = new Set(Array.isArray(submittedAnswer.option_ids) ? submittedAnswer.option_ids : []);
      const isCorrect = correct.size === submitted.size && [...correct].every((id) => submitted.has(id));
      return { isCorrect, earnedScore: isCorrect ? maxScore : 0, maxScore };
    }
    case 'FILL_BLANK': {
      const acceptedList = answerSpec.accepted_answers || [];
      const caseSensitive = !!answerSpec.case_sensitive;
      const submittedBlanks = Array.isArray(submittedAnswer.blanks) ? submittedAnswer.blanks : [];
      let correctBlanks = 0;
      acceptedList.forEach((accepted, i) => {
        const raw = (submittedBlanks[i] ?? '').toString().trim();
        const norm = caseSensitive ? raw : raw.toLowerCase();
        const acceptedNorm = accepted.map((a) => (caseSensitive ? a.trim() : a.trim().toLowerCase()));
        if (acceptedNorm.includes(norm)) correctBlanks += 1;
      });
      const total = acceptedList.length || 1;
      const isCorrect = correctBlanks === total;
      return { isCorrect, earnedScore: (correctBlanks / total) * maxScore, maxScore };
    }
    case 'MATCHING': {
      const correctPairs = answerSpec.pairs || [];
      const submittedPairs = Array.isArray(submittedAnswer.pairs) ? submittedAnswer.pairs : [];
      const submittedMap = new Map(submittedPairs.map((p) => [p.left_id, p.right_id]));
      let matchCount = 0;
      correctPairs.forEach((p) => {
        if (submittedMap.get(p.left_id) === p.right_id) matchCount += 1;
      });
      const total = correctPairs.length || 1;
      const isCorrect = matchCount === total;
      return { isCorrect, earnedScore: (matchCount / total) * maxScore, maxScore };
    }
    case 'ORDERING':
    case 'DRAG_DROP': {
      const correctOrder = answerSpec.ordered_item_ids || [];
      const submittedOrder = Array.isArray(submittedAnswer.ordered_item_ids) ? submittedAnswer.ordered_item_ids : [];
      const partialCredit = !!answerSpec.partial_credit;
      if (!partialCredit) {
        const isCorrect =
          correctOrder.length === submittedOrder.length && correctOrder.every((id, i) => id === submittedOrder[i]);
        return { isCorrect, earnedScore: isCorrect ? maxScore : 0, maxScore };
      }
      let correctPos = 0;
      correctOrder.forEach((id, i) => {
        if (submittedOrder[i] === id) correctPos += 1;
      });
      const total = correctOrder.length || 1;
      const isCorrect = correctPos === total;
      return { isCorrect, earnedScore: (correctPos / total) * maxScore, maxScore };
    }
    case 'WORD_SCRAMBLE': {
      const target = (answerSpec.normalized_word || '').trim().toLowerCase();
      const submitted = (submittedAnswer.value || '').toString().trim().toLowerCase();
      const isCorrect = target.length > 0 && target === submitted;
      return { isCorrect, earnedScore: isCorrect ? maxScore : 0, maxScore };
    }
    default:
      return empty;
  }
}

function assertValidOrThrow(type, content, answer) {
  const errors = validateQuestionPayload(type, content, answer);
  if (errors.length) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Question content/answer invalid', errors);
  }
}

module.exports = {
  QUESTION_TYPES,
  sanitizeQuestionForClient,
  getHint,
  validateQuestionPayload,
  assertValidOrThrow,
  gradeAnswer,
};
