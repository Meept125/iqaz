// Admin / Content Editor CMS: CRUD + publish workflow + audit log (UC-08, BR-CONTENT-*, FR-045..049).
const { get, all, run } = require('../db');
const { id } = require('../utils/id');
const ApiError = require('../utils/ApiError');
const questionsSvc = require('./questions');

function auditLog(actorUserId, action, entityType, entityId, before, after) {
  run(
    'INSERT INTO audit_logs (id, actor_user_id, action, entity_type, entity_id, before_json, after_json) VALUES (?,?,?,?,?,?,?)',
    [id('aud'), actorUserId || null, action, entityType, entityId, before ? JSON.stringify(before) : null, after ? JSON.stringify(after) : null]
  );
}

// ---------- World / Subject / Course (simple CRUD, cascade delete allowed) ----------

function listWorlds() {
  return all('SELECT * FROM worlds ORDER BY order_no ASC');
}
function createWorld(actorId, d) {
  const wid = id('wld');
  run('INSERT INTO worlds (id, name, icon, order_no, age_min, age_max, status) VALUES (?,?,?,?,?,?,?)', [
    wid,
    d.name,
    d.icon || null,
    d.orderNo || 0,
    d.ageMin ?? null,
    d.ageMax ?? null,
    d.status || 'PUBLISHED',
  ]);
  auditLog(actorId, 'CREATE', 'World', wid, null, d);
  return get('SELECT * FROM worlds WHERE id = ?', [wid]);
}
function updateWorld(actorId, worldId, d) {
  const before = get('SELECT * FROM worlds WHERE id = ?', [worldId]);
  if (!before) throw ApiError.notFound('World not found');
  run('UPDATE worlds SET name=?, icon=?, order_no=?, age_min=?, age_max=?, status=? WHERE id=?', [
    d.name ?? before.name,
    d.icon ?? before.icon,
    d.orderNo ?? before.order_no,
    d.ageMin ?? before.age_min,
    d.ageMax ?? before.age_max,
    d.status ?? before.status,
    worldId,
  ]);
  const after = get('SELECT * FROM worlds WHERE id = ?', [worldId]);
  auditLog(actorId, 'UPDATE', 'World', worldId, before, after);
  return after;
}

function listSubjects(worldId) {
  return worldId
    ? all('SELECT * FROM subjects WHERE world_id = ? ORDER BY order_no ASC', [worldId])
    : all('SELECT * FROM subjects ORDER BY order_no ASC');
}
function createSubject(actorId, d) {
  const sid = id('sub');
  run('INSERT INTO subjects (id, world_id, name, grade_from, grade_to, order_no) VALUES (?,?,?,?,?,?)', [
    sid,
    d.worldId,
    d.name,
    d.gradeFrom ?? null,
    d.gradeTo ?? null,
    d.orderNo || 0,
  ]);
  auditLog(actorId, 'CREATE', 'Subject', sid, null, d);
  return get('SELECT * FROM subjects WHERE id = ?', [sid]);
}
function updateSubject(actorId, subjectId, d) {
  const before = get('SELECT * FROM subjects WHERE id = ?', [subjectId]);
  if (!before) throw ApiError.notFound('Subject not found');
  run('UPDATE subjects SET name=?, grade_from=?, grade_to=?, order_no=? WHERE id=?', [
    d.name ?? before.name,
    d.gradeFrom ?? before.grade_from,
    d.gradeTo ?? before.grade_to,
    d.orderNo ?? before.order_no,
    subjectId,
  ]);
  const after = get('SELECT * FROM subjects WHERE id = ?', [subjectId]);
  auditLog(actorId, 'UPDATE', 'Subject', subjectId, before, after);
  return after;
}

function listCourses(subjectId) {
  return subjectId
    ? all('SELECT * FROM courses WHERE subject_id = ? ORDER BY order_no ASC', [subjectId])
    : all('SELECT * FROM courses ORDER BY order_no ASC');
}
function createCourse(actorId, d) {
  const cid = id('crs');
  run('INSERT INTO courses (id, subject_id, title, order_no) VALUES (?,?,?,?)', [cid, d.subjectId, d.title, d.orderNo || 0]);
  auditLog(actorId, 'CREATE', 'Course', cid, null, d);
  return get('SELECT * FROM courses WHERE id = ?', [cid]);
}
function updateCourse(actorId, courseId, d) {
  const before = get('SELECT * FROM courses WHERE id = ?', [courseId]);
  if (!before) throw ApiError.notFound('Course not found');
  run('UPDATE courses SET title=?, order_no=? WHERE id=?', [d.title ?? before.title, d.orderNo ?? before.order_no, courseId]);
  const after = get('SELECT * FROM courses WHERE id = ?', [courseId]);
  auditLog(actorId, 'UPDATE', 'Course', courseId, before, after);
  return after;
}

// ---------- Lesson (BR-CONTENT-01: no hard delete once it has attempts) ----------

function listLessons(courseId) {
  return courseId
    ? all('SELECT * FROM lessons WHERE course_id = ? ORDER BY order_no ASC', [courseId])
    : all('SELECT * FROM lessons ORDER BY order_no ASC');
}
function createLesson(actorId, d) {
  const lid = id('lsn');
  run('INSERT INTO lessons (id, course_id, title, objective, min_pass_score, order_no, status, cover_image_url) VALUES (?,?,?,?,?,?,?,?)', [
    lid,
    d.courseId,
    d.title,
    d.objective || null,
    d.minPassScore ?? 70,
    d.orderNo || 0,
    'DRAFT',
    d.coverImageUrl || null,
  ]);
  auditLog(actorId, 'CREATE', 'Lesson', lid, null, d);
  return get('SELECT * FROM lessons WHERE id = ?', [lid]);
}
function updateLesson(actorId, lessonId, d) {
  const before = get('SELECT * FROM lessons WHERE id = ?', [lessonId]);
  if (!before) throw ApiError.notFound('Lesson not found');
  // coverImageUrl dùng "in" thay vì "??" vì null ở đây có nghĩa là "bỏ ảnh bìa" (khác với
  // undefined = "không đổi") - "??" sẽ coi cả hai là nullish nên không phân biệt được.
  run('UPDATE lessons SET title=?, objective=?, min_pass_score=?, order_no=?, cover_image_url=? WHERE id=?', [
    d.title ?? before.title,
    d.objective ?? before.objective,
    d.minPassScore ?? before.min_pass_score,
    d.orderNo ?? before.order_no,
    'coverImageUrl' in d ? d.coverImageUrl : before.cover_image_url,
    lessonId,
  ]);
  const after = get('SELECT * FROM lessons WHERE id = ?', [lessonId]);
  auditLog(actorId, 'UPDATE', 'Lesson', lessonId, before, after);
  return after;
}
function addLessonPrerequisite(actorId, lessonId, prerequisiteLessonId, minScore = 70) {
  const pid = id('req');
  run('INSERT INTO lesson_prerequisites (id, lesson_id, prerequisite_lesson_id, rule_type, min_score) VALUES (?,?,?,?,?)', [
    pid,
    lessonId,
    prerequisiteLessonId,
    'MIN_SCORE',
    minScore,
  ]);
  auditLog(actorId, 'CREATE', 'LessonPrerequisite', pid, null, { lessonId, prerequisiteLessonId, minScore });
  return get('SELECT * FROM lesson_prerequisites WHERE id = ?', [pid]);
}

/** UC-08 step 5: validate before publish; step 6: publish or reject with error list. */
function validateLessonForPublish(lessonId) {
  const errors = [];
  const exercises = all('SELECT * FROM exercises WHERE lesson_id = ?', [lessonId]);
  if (exercises.length === 0) errors.push('Lesson chưa có exercise nào.');
  exercises.forEach((e) => {
    const published = all(`SELECT * FROM questions WHERE exercise_id = ? AND status = 'PUBLISHED'`, [e.id]);
    if (published.length === 0) errors.push(`Exercise "${e.title}" chưa có câu hỏi published.`);
  });
  return errors;
}
function publishLesson(actorId, lessonId) {
  const lesson = get('SELECT * FROM lessons WHERE id = ?', [lessonId]);
  if (!lesson) throw ApiError.notFound('Lesson not found');
  const errors = validateLessonForPublish(lessonId);
  if (errors.length) throw ApiError.badRequest('VALIDATION_ERROR', 'Lesson chưa đủ điều kiện publish', errors);
  run("UPDATE lessons SET status='PUBLISHED', version = version + 1 WHERE id = ?", [lessonId]);
  const after = get('SELECT * FROM lessons WHERE id = ?', [lessonId]);
  auditLog(actorId, 'PUBLISH', 'Lesson', lessonId, lesson, after);
  return after;
}
function unpublishLesson(actorId, lessonId) {
  const before = get('SELECT * FROM lessons WHERE id = ?', [lessonId]);
  if (!before) throw ApiError.notFound('Lesson not found');
  run("UPDATE lessons SET status='UNPUBLISHED' WHERE id = ?", [lessonId]);
  const after = get('SELECT * FROM lessons WHERE id = ?', [lessonId]);
  auditLog(actorId, 'UNPUBLISH', 'Lesson', lessonId, before, after);
  return after;
}
function deleteLesson(actorId, lessonId) {
  const before = get('SELECT * FROM lessons WHERE id = ?', [lessonId]);
  if (!before) throw ApiError.notFound('Lesson not found');
  const hasAttempts = get(
    `SELECT 1 FROM attempts a JOIN exercises e ON e.id = a.target_id WHERE e.lesson_id = ? LIMIT 1`,
    [lessonId]
  );
  if (hasAttempts) {
    run("UPDATE lessons SET status='ARCHIVED' WHERE id = ?", [lessonId]);
    auditLog(actorId, 'ARCHIVE', 'Lesson', lessonId, before, { status: 'ARCHIVED' });
    return { archived: true };
  }
  run('DELETE FROM lessons WHERE id = ?', [lessonId]);
  auditLog(actorId, 'DELETE', 'Lesson', lessonId, before, null);
  return { deleted: true };
}

// ---------- Exercise ----------

function listExercises(lessonId) {
  return all('SELECT * FROM exercises WHERE lesson_id = ? ORDER BY order_no ASC', [lessonId]);
}
function createExercise(actorId, d) {
  const eid = id('exr');
  run(
    'INSERT INTO exercises (id, lesson_id, title, mode, time_limit_sec, order_no, instant_feedback) VALUES (?,?,?,?,?,?,?)',
    [eid, d.lessonId, d.title, d.mode || 'PRACTICE', d.timeLimitSec ?? null, d.orderNo || 0, d.instantFeedback === false ? 0 : 1]
  );
  auditLog(actorId, 'CREATE', 'Exercise', eid, null, d);
  return get('SELECT * FROM exercises WHERE id = ?', [eid]);
}
function updateExercise(actorId, exerciseId, d) {
  const before = get('SELECT * FROM exercises WHERE id = ?', [exerciseId]);
  if (!before) throw ApiError.notFound('Exercise not found');
  run('UPDATE exercises SET title=?, mode=?, time_limit_sec=?, order_no=?, instant_feedback=? WHERE id=?', [
    d.title ?? before.title,
    d.mode ?? before.mode,
    d.timeLimitSec ?? before.time_limit_sec,
    d.orderNo ?? before.order_no,
    d.instantFeedback == null ? before.instant_feedback : d.instantFeedback ? 1 : 0,
    exerciseId,
  ]);
  const after = get('SELECT * FROM exercises WHERE id = ?', [exerciseId]);
  auditLog(actorId, 'UPDATE', 'Exercise', exerciseId, before, after);
  return after;
}

// ---------- Question (BR-QE-01, BR-CONTENT-02 versioning) ----------

function listQuestions(filters = {}) {
  const clauses = [];
  const params = [];
  if (filters.exerciseId) {
    clauses.push('exercise_id = ?');
    params.push(filters.exerciseId);
  }
  if (filters.status) {
    clauses.push('status = ?');
    params.push(filters.status);
  }
  if (filters.type) {
    clauses.push('type = ?');
    params.push(filters.type);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  return all(`SELECT * FROM questions ${where} ORDER BY order_no ASC, created_at DESC`, params);
}

function createQuestion(actorId, d) {
  questionsSvc.assertValidOrThrow(d.type, d.content, d.answer);
  const qid = id('qst');
  run(
    `INSERT INTO questions (id, exercise_id, type, prompt, content_json, answer_json, difficulty, hint_text, max_score, order_no, status)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    [
      qid,
      d.exerciseId || null,
      d.type,
      d.prompt,
      JSON.stringify(d.content),
      JSON.stringify(d.answer),
      d.difficulty || 'MEDIUM',
      d.hintText || null,
      d.maxScore || 1,
      d.orderNo || 0,
      'DRAFT',
    ]
  );
  if (Array.isArray(d.skillIds)) {
    d.skillIds.forEach((skillId) => {
      run('INSERT OR IGNORE INTO question_skills (question_id, skill_id, weight) VALUES (?,?,?)', [qid, skillId, 1]);
    });
  }
  auditLog(actorId, 'CREATE', 'Question', qid, null, { ...d, answer: '[hidden]' });
  return get('SELECT * FROM questions WHERE id = ?', [qid]);
}

/** BR-CONTENT-02: editing a published question that already has answers creates a new version instead of mutating it. */
function updateQuestion(actorId, questionId, d) {
  const existing = get('SELECT * FROM questions WHERE id = ?', [questionId]);
  if (!existing) throw ApiError.notFound('Question not found');

  const nextType = d.type || existing.type;
  const nextContent = d.content || JSON.parse(existing.content_json);
  const nextAnswer = d.answer || JSON.parse(existing.answer_json);
  questionsSvc.assertValidOrThrow(nextType, nextContent, nextAnswer);

  const hasAnswers = get('SELECT 1 FROM answer_attempts WHERE question_id = ? LIMIT 1', [questionId]);
  const scoringChanged = d.content !== undefined || d.answer !== undefined || d.type !== undefined;

  if (existing.status === 'PUBLISHED' && hasAnswers && scoringChanged) {
    const newId = id('qst');
    run(
      `INSERT INTO questions (id, exercise_id, type, prompt, content_json, answer_json, difficulty, hint_text, max_score, order_no, status, version)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        newId,
        existing.exercise_id,
        nextType,
        d.prompt ?? existing.prompt,
        JSON.stringify(nextContent),
        JSON.stringify(nextAnswer),
        d.difficulty ?? existing.difficulty,
        d.hintText === undefined ? existing.hint_text : d.hintText,
        d.maxScore ?? existing.max_score,
        d.orderNo ?? existing.order_no,
        'PUBLISHED',
        existing.version + 1,
      ]
    );
    const skillRows = all('SELECT skill_id, weight FROM question_skills WHERE question_id = ?', [questionId]);
    skillRows.forEach((s) => run('INSERT INTO question_skills (question_id, skill_id, weight) VALUES (?,?,?)', [newId, s.skill_id, s.weight]));
    run("UPDATE questions SET status='ARCHIVED' WHERE id = ?", [questionId]);
    auditLog(actorId, 'VERSION', 'Question', newId, { previousVersionId: questionId }, { ...d, answer: '[hidden]' });
    return get('SELECT * FROM questions WHERE id = ?', [newId]);
  }

  run(
    `UPDATE questions SET type=?, prompt=?, content_json=?, answer_json=?, difficulty=?, hint_text=?, max_score=?, order_no=? WHERE id=?`,
    [
      nextType,
      d.prompt ?? existing.prompt,
      JSON.stringify(nextContent),
      JSON.stringify(nextAnswer),
      d.difficulty ?? existing.difficulty,
      d.hintText === undefined ? existing.hint_text : d.hintText,
      d.maxScore ?? existing.max_score,
      d.orderNo ?? existing.order_no,
      questionId,
    ]
  );
  const after = get('SELECT * FROM questions WHERE id = ?', [questionId]);
  auditLog(actorId, 'UPDATE', 'Question', questionId, { ...existing, answer_json: '[hidden]' }, { ...after, answer_json: '[hidden]' });
  return after;
}

function publishQuestion(actorId, questionId) {
  const before = get('SELECT * FROM questions WHERE id = ?', [questionId]);
  if (!before) throw ApiError.notFound('Question not found');
  questionsSvc.assertValidOrThrow(before.type, JSON.parse(before.content_json), JSON.parse(before.answer_json));
  run("UPDATE questions SET status='PUBLISHED' WHERE id = ?", [questionId]);
  auditLog(actorId, 'PUBLISH', 'Question', questionId, before, { status: 'PUBLISHED' });
  return get('SELECT * FROM questions WHERE id = ?', [questionId]);
}

function deleteQuestion(actorId, questionId) {
  const before = get('SELECT * FROM questions WHERE id = ?', [questionId]);
  if (!before) throw ApiError.notFound('Question not found');
  const hasAnswers = get('SELECT 1 FROM answer_attempts WHERE question_id = ? LIMIT 1', [questionId]);
  if (hasAnswers) {
    run("UPDATE questions SET status='ARCHIVED' WHERE id = ?", [questionId]);
    auditLog(actorId, 'ARCHIVE', 'Question', questionId, before, { status: 'ARCHIVED' });
    return { archived: true };
  }
  run('DELETE FROM questions WHERE id = ?', [questionId]);
  auditLog(actorId, 'DELETE', 'Question', questionId, before, null);
  return { deleted: true };
}

// ---------- Skill / Achievement / Assessment (simple CRUD) ----------

function listSkills() {
  return all('SELECT * FROM skills ORDER BY name ASC');
}
function createSkill(actorId, d) {
  const sid = id('skl');
  run('INSERT INTO skills (id, code, name, subject_id, parent_skill_id) VALUES (?,?,?,?,?)', [
    sid,
    d.code,
    d.name,
    d.subjectId || null,
    d.parentSkillId || null,
  ]);
  auditLog(actorId, 'CREATE', 'Skill', sid, null, d);
  return get('SELECT * FROM skills WHERE id = ?', [sid]);
}

function listAchievements() {
  return all('SELECT * FROM achievements ORDER BY code ASC');
}
function createAchievement(actorId, d) {
  const aid = id('ach');
  run('INSERT INTO achievements (id, code, name, description, condition_json, repeatable) VALUES (?,?,?,?,?,?)', [
    aid,
    d.code,
    d.name,
    d.description || null,
    JSON.stringify(d.condition || {}),
    d.repeatable ? 1 : 0,
  ]);
  auditLog(actorId, 'CREATE', 'Achievement', aid, null, d);
  return get('SELECT * FROM achievements WHERE id = ?', [aid]);
}

function listAssessmentTests() {
  return all('SELECT * FROM assessment_tests ORDER BY age_band ASC, version DESC');
}
function createAssessmentTest(actorId, d) {
  const tid = id('atst');
  run('INSERT INTO assessment_tests (id, age_band, version, title, status, total_questions) VALUES (?,?,?,?,?,?)', [
    tid,
    d.ageBand,
    d.version || 1,
    d.title,
    d.status || 'DRAFT',
    d.totalQuestions || 25,
  ]);
  auditLog(actorId, 'CREATE', 'AssessmentTest', tid, null, d);
  return get('SELECT * FROM assessment_tests WHERE id = ?', [tid]);
}
function addAssessmentQuestion(actorId, assessmentId, questionId, orderNo, dimensionWeights) {
  const aqid = id('aq');
  run('INSERT INTO assessment_questions (id, assessment_id, question_id, order_no, dimension_weights_json) VALUES (?,?,?,?,?)', [
    aqid,
    assessmentId,
    questionId,
    orderNo || 0,
    JSON.stringify(dimensionWeights),
  ]);
  auditLog(actorId, 'CREATE', 'AssessmentQuestion', aqid, null, { assessmentId, questionId, dimensionWeights });
  return get('SELECT * FROM assessment_questions WHERE id = ?', [aqid]);
}
function publishAssessmentTest(actorId, assessmentId) {
  const before = get('SELECT * FROM assessment_tests WHERE id = ?', [assessmentId]);
  if (!before) throw ApiError.notFound('Assessment test not found');
  const qCount = get('SELECT COUNT(*) c FROM assessment_questions WHERE assessment_id = ?', [assessmentId]).c;
  if (qCount === 0) throw ApiError.badRequest('VALIDATION_ERROR', 'Assessment chưa có câu hỏi nào');
  run("UPDATE assessment_tests SET status='PUBLISHED' WHERE id = ?", [assessmentId]);
  auditLog(actorId, 'PUBLISH', 'AssessmentTest', assessmentId, before, { status: 'PUBLISHED' });
  return get('SELECT * FROM assessment_tests WHERE id = ?', [assessmentId]);
}

// ---------- Dashboard (FR-049) ----------

function getDashboardStats() {
  return {
    users: get('SELECT COUNT(*) c FROM users').c,
    children: get('SELECT COUNT(*) c FROM child_profiles').c,
    attempts: get('SELECT COUNT(*) c FROM attempts').c,
    completedAttempts: get(`SELECT COUNT(*) c FROM attempts WHERE status='COMPLETED'`).c,
    publishedLessons: get(`SELECT COUNT(*) c FROM lessons WHERE status='PUBLISHED'`).c,
    draftLessons: get(`SELECT COUNT(*) c FROM lessons WHERE status='DRAFT'`).c,
    publishedQuestions: get(`SELECT COUNT(*) c FROM questions WHERE status='PUBLISHED'`).c,
    draftQuestions: get(`SELECT COUNT(*) c FROM questions WHERE status='DRAFT'`).c,
    recentAudit: all('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 20'),
  };
}

module.exports = {
  listWorlds, createWorld, updateWorld,
  listSubjects, createSubject, updateSubject,
  listCourses, createCourse, updateCourse,
  listLessons, createLesson, updateLesson, addLessonPrerequisite, validateLessonForPublish, publishLesson, unpublishLesson, deleteLesson,
  listExercises, createExercise, updateExercise,
  listQuestions, createQuestion, updateQuestion, publishQuestion, deleteQuestion,
  listSkills, createSkill,
  listAchievements, createAchievement,
  listAssessmentTests, createAssessmentTest, addAssessmentQuestion, publishAssessmentTest,
  getDashboardStats,
};
