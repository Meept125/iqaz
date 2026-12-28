// Classroom feature: a Teacher opens a Class, Students join with a code, the Teacher
// uploads "đề" (standalone exercises/question sets) and assigns them as homework to
// the class, then reviews a per-student roster of scores.
//
// Reuses the existing Question Engine and Attempt lifecycle (learning.createExerciseAttempt,
// and the generic /api/attempts/:id/* routes) - a teacher's exercise is graded exactly the
// same way a curriculum lesson's exercise is, just without a lesson wrapper.
const { get, all, run } = require('../db');
const { id } = require('../utils/id');
const ApiError = require('../utils/ApiError');
const questionsSvc = require('./questions');

function generateJoinCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I to avoid confusion
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = '';
    for (let i = 0; i < 6; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
    if (!get('SELECT 1 FROM classes WHERE join_code = ?', [code])) return code;
  }
  throw new Error('Could not generate a unique join code');
}

function assertTeacherOwnsClass(teacherId, classId) {
  const cls = get('SELECT * FROM classes WHERE id = ?', [classId]);
  if (!cls) throw ApiError.notFound('Class not found');
  if (cls.teacher_user_id !== teacherId) throw ApiError.forbidden('Không sở hữu lớp học này');
  return cls;
}

function assertTeacherOwnsExercise(teacherId, exerciseId) {
  const exercise = get('SELECT * FROM exercises WHERE id = ?', [exerciseId]);
  if (!exercise) throw ApiError.notFound('Exercise not found');
  if (exercise.owner_teacher_id !== teacherId) throw ApiError.forbidden('Không sở hữu đề này');
  return exercise;
}

// ---------- Classes ----------

function createClass(teacherId, { name, description, grade }) {
  const classId = id('cls');
  run('INSERT INTO classes (id, teacher_user_id, name, description, grade, join_code) VALUES (?,?,?,?,?,?)', [
    classId,
    teacherId,
    name,
    description || null,
    grade ?? null,
    generateJoinCode(),
  ]);
  return get('SELECT * FROM classes WHERE id = ?', [classId]);
}

function listClassesForTeacher(teacherId) {
  const classes = all('SELECT * FROM classes WHERE teacher_user_id = ? ORDER BY created_at DESC', [teacherId]);
  return classes.map((c) => ({
    ...c,
    memberCount: get('SELECT COUNT(*) c FROM class_members WHERE class_id = ?', [c.id]).c,
  }));
}

function listClassMembers(teacherId, classId) {
  assertTeacherOwnsClass(teacherId, classId);
  return all(
    `SELECT cp.id, cp.nickname, cp.avatar, cp.grade, cm.joined_at
       FROM class_members cm JOIN child_profiles cp ON cp.id = cm.child_id
      WHERE cm.class_id = ? ORDER BY cm.joined_at ASC`,
    [classId]
  );
}

/** FR: mo lop cho hoc sinh tham gia. Idempotent - joining twice just returns the existing membership. */
function joinClass(childId, joinCode) {
  const cls = get('SELECT * FROM classes WHERE join_code = ?', [String(joinCode).toUpperCase()]);
  if (!cls || cls.status !== 'ACTIVE') throw ApiError.notFound('Mã lớp không hợp lệ hoặc lớp đã đóng');
  const existing = get('SELECT * FROM class_members WHERE class_id = ? AND child_id = ?', [cls.id, childId]);
  if (!existing) {
    run('INSERT INTO class_members (class_id, child_id) VALUES (?, ?)', [cls.id, childId]);
  }
  return cls;
}

function listClassesForChild(childId) {
  return all(
    `SELECT c.id, c.name, c.description, c.grade, u.email as teacher_email
       FROM class_members cm JOIN classes c ON c.id = cm.class_id JOIN users u ON u.id = c.teacher_user_id
      WHERE cm.child_id = ? ORDER BY cm.joined_at DESC`,
    [childId]
  );
}

// ---------- Teacher-authored exercises ("đề") ----------

function createStandaloneExercise(teacherId, { title, mode, timeLimitSec }) {
  const exerciseId = id('exr');
  run('INSERT INTO exercises (id, lesson_id, owner_teacher_id, title, mode, time_limit_sec, instant_feedback) VALUES (?,NULL,?,?,?,?,1)', [
    exerciseId,
    teacherId,
    title,
    mode || 'PRACTICE',
    timeLimitSec ?? null,
  ]);
  return get('SELECT * FROM exercises WHERE id = ?', [exerciseId]);
}

function listExercisesForTeacher(teacherId) {
  return all('SELECT * FROM exercises WHERE owner_teacher_id = ? ORDER BY rowid DESC', [teacherId]);
}

function listQuestionsForExercise(teacherId, exerciseId) {
  assertTeacherOwnsExercise(teacherId, exerciseId);
  return all('SELECT * FROM questions WHERE exercise_id = ? ORDER BY order_no ASC', [exerciseId]);
}

/** Teachers publish immediately (no draft/review workflow, unlike the Admin CMS). */
function addQuestionToExercise(teacherId, exerciseId, d) {
  assertTeacherOwnsExercise(teacherId, exerciseId);
  questionsSvc.assertValidOrThrow(d.type, d.content, d.answer);
  const qid = id('qst');
  run(
    `INSERT INTO questions (id, exercise_id, type, prompt, content_json, answer_json, difficulty, hint_text, max_score, order_no, status)
     VALUES (?,?,?,?,?,?,?,?,?,?, 'PUBLISHED')`,
    [
      qid,
      exerciseId,
      d.type,
      d.prompt,
      JSON.stringify(d.content),
      JSON.stringify(d.answer),
      d.difficulty || 'MEDIUM',
      d.hintText || null,
      d.maxScore || 1,
      d.orderNo || 0,
    ]
  );
  return get('SELECT * FROM questions WHERE id = ?', [qid]);
}

function deleteQuestion(teacherId, exerciseId, questionId) {
  assertTeacherOwnsExercise(teacherId, exerciseId);
  const q = get('SELECT * FROM questions WHERE id = ? AND exercise_id = ?', [questionId, exerciseId]);
  if (!q) throw ApiError.notFound('Question not found');
  const hasAnswers = get('SELECT 1 FROM answer_attempts WHERE question_id = ? LIMIT 1', [questionId]);
  if (hasAnswers) {
    run("UPDATE questions SET status='ARCHIVED' WHERE id = ?", [questionId]);
    return { archived: true };
  }
  run('DELETE FROM questions WHERE id = ?', [questionId]);
  return { deleted: true };
}

// ---------- Assignments (giao bai tap) ----------

function createAssignment(teacherId, { classId, exerciseId, title, instructions, dueAt }) {
  assertTeacherOwnsClass(teacherId, classId);
  assertTeacherOwnsExercise(teacherId, exerciseId);
  const published = get(`SELECT COUNT(*) c FROM questions WHERE exercise_id = ? AND status = 'PUBLISHED'`, [exerciseId]).c;
  if (published === 0) throw ApiError.badRequest('VALIDATION_ERROR', 'Đề chưa có câu hỏi nào, hãy thêm câu hỏi trước khi giao bài');

  const assignmentId = id('asg');
  run(
    `INSERT INTO assignments (id, class_id, exercise_id, title, instructions, due_at, created_by_teacher_id) VALUES (?,?,?,?,?,?,?)`,
    [assignmentId, classId, exerciseId, title, instructions || null, dueAt || null, teacherId]
  );
  return get('SELECT * FROM assignments WHERE id = ?', [assignmentId]);
}

function listAssignmentsForClass(teacherId, classId) {
  assertTeacherOwnsClass(teacherId, classId);
  const memberCount = get('SELECT COUNT(*) c FROM class_members WHERE class_id = ?', [classId]).c;
  const assignments = all('SELECT * FROM assignments WHERE class_id = ? ORDER BY created_at DESC', [classId]);
  return assignments.map((a) => ({
    ...a,
    memberCount,
    completedCount: get(`SELECT COUNT(*) c FROM assignment_submissions WHERE assignment_id = ? AND status = 'COMPLETED'`, [a.id]).c,
  }));
}

/** Teacher's roster view: every class member, joined to their submission status (defaults to NOT_STARTED). */
function getAssignmentRoster(teacherId, assignmentId) {
  const assignment = get('SELECT * FROM assignments WHERE id = ?', [assignmentId]);
  if (!assignment) throw ApiError.notFound('Assignment not found');
  assertTeacherOwnsClass(teacherId, assignment.class_id);

  const members = all(
    `SELECT cp.id as child_id, cp.nickname, cp.avatar
       FROM class_members cm JOIN child_profiles cp ON cp.id = cm.child_id
      WHERE cm.class_id = ? ORDER BY cp.nickname ASC`,
    [assignment.class_id]
  );
  const submissions = all('SELECT * FROM assignment_submissions WHERE assignment_id = ?', [assignmentId]);
  const byChild = new Map(submissions.map((s) => [s.child_id, s]));

  return {
    assignment,
    roster: members.map((m) => {
      const sub = byChild.get(m.child_id);
      return {
        childId: m.child_id,
        nickname: m.nickname,
        avatar: m.avatar,
        status: sub?.status || 'NOT_STARTED',
        score: sub?.score ?? null,
        submittedAt: sub?.submitted_at ?? null,
      };
    }),
  };
}

function listAssignmentsForChild(childId) {
  const rows = all(
    `SELECT a.*, c.name as class_name
       FROM assignments a
       JOIN classes c ON c.id = a.class_id
       JOIN class_members cm ON cm.class_id = a.class_id AND cm.child_id = ?
      WHERE a.status = 'PUBLISHED'
      ORDER BY (a.due_at IS NULL), a.due_at ASC`,
    [childId]
  );
  return rows.map((a) => {
    const sub = get('SELECT status, score FROM assignment_submissions WHERE assignment_id = ? AND child_id = ?', [a.id, childId]);
    return {
      id: a.id,
      title: a.title,
      instructions: a.instructions,
      className: a.class_name,
      dueAt: a.due_at,
      exerciseId: a.exercise_id,
      status: sub?.status || 'NOT_STARTED',
      score: sub?.score ?? null,
    };
  });
}

/** Starts (or resumes) an attempt for an assignment; links it into assignment_submissions. */
function startAssignmentAttempt(childId, assignmentId) {
  const assignment = get('SELECT * FROM assignments WHERE id = ?', [assignmentId]);
  if (!assignment || assignment.status !== 'PUBLISHED') throw ApiError.notFound('Assignment not found');
  const membership = get('SELECT 1 FROM class_members WHERE class_id = ? AND child_id = ?', [assignment.class_id, childId]);
  if (!membership) throw ApiError.forbidden('Bé chưa tham gia lớp học chứa bài tập này');

  // Deferred require to avoid a require-cycle at module load time (learning.js does not require classroom.js).
  const learning = require('./learning');
  const { attempt, resumed } = learning.createExerciseAttempt(childId, assignment.exercise_id);

  const existingSub = get('SELECT * FROM assignment_submissions WHERE assignment_id = ? AND child_id = ?', [assignmentId, childId]);
  if (!existingSub) {
    run(`INSERT INTO assignment_submissions (id, assignment_id, child_id, attempt_id, status) VALUES (?,?,?,?, 'IN_PROGRESS')`, [
      id('sub'),
      assignmentId,
      childId,
      attempt.id,
    ]);
  } else {
    run(`UPDATE assignment_submissions SET attempt_id = ?, status = 'IN_PROGRESS' WHERE id = ?`, [attempt.id, existingSub.id]);
  }

  return { attempt, resumed };
}

module.exports = {
  createClass,
  listClassesForTeacher,
  listClassMembers,
  joinClass,
  listClassesForChild,
  createStandaloneExercise,
  listExercisesForTeacher,
  listQuestionsForExercise,
  addQuestionToExercise,
  deleteQuestion,
  createAssignment,
  listAssignmentsForClass,
  getAssignmentRoster,
  listAssignmentsForChild,
  startAssignmentAttempt,
};
