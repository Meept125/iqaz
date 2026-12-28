// Learning Map + Lesson unlock + Attempt lifecycle (UC-02, UC-03, UC-04, BR-LEARN-*).
const { get, all, run, transaction } = require('../db');
const { id } = require('../utils/id');
const ApiError = require('../utils/ApiError');
const questions = require('./questions');
const scoring = require('./scoring');
const gamification = require('./gamification');
const reporting = require('./reporting');
const { todayInTz } = require('../utils/date');
const { getLessonDynamicStatus } = require('./lessonStatus');

function getWorldsTree(childId) {
  const worlds = all(`SELECT * FROM worlds WHERE status = 'PUBLISHED' ORDER BY order_no ASC`);
  return worlds.map((w) => {
    const subjects = all('SELECT * FROM subjects WHERE world_id = ? ORDER BY order_no ASC', [w.id]);
    return {
      id: w.id,
      name: w.name,
      icon: w.icon,
      subjects: subjects.map((s) => {
        const courses = all('SELECT * FROM courses WHERE subject_id = ? ORDER BY order_no ASC', [s.id]);
        return {
          id: s.id,
          name: s.name,
          gradeFrom: s.grade_from,
          gradeTo: s.grade_to,
          courses: courses.map((c) => {
            const lessons = all(
              `SELECT * FROM lessons WHERE course_id = ? AND status = 'PUBLISHED' ORDER BY order_no ASC`,
              [c.id]
            );
            return {
              id: c.id,
              title: c.title,
              lessons: lessons.map((l) => {
                const progress = childId
                  ? get('SELECT best_score, latest_score FROM lesson_progress WHERE child_id = ? AND lesson_id = ?', [
                      childId,
                      l.id,
                    ])
                  : null;
                return {
                  id: l.id,
                  title: l.title,
                  objective: l.objective,
                  minPassScore: l.min_pass_score,
                  status: childId ? getLessonDynamicStatus(childId, l.id) : 'AVAILABLE',
                  bestScore: progress?.best_score ?? null,
                  latestScore: progress?.latest_score ?? null,
                  coverImageUrl: l.cover_image_url ?? null,
                };
              }),
            };
          }),
        };
      }),
    };
  });
}

function findContinueLesson(childId) {
  const inProgress = get(
    `SELECT lesson_id FROM lesson_progress WHERE child_id = ? AND status = 'IN_PROGRESS' LIMIT 1`,
    [childId]
  );
  if (inProgress) return inProgress.lesson_id;
  return null;
}

function getHome(childId) {
  const child = get(
    'SELECT id, nickname, avatar, total_xp, level, current_streak, best_streak, grade FROM child_profiles WHERE id = ?',
    [childId]
  );
  const worldsTree = getWorldsTree(childId);
  const continueLessonId = findContinueLesson(childId);

  // "Nhiem vu hom nay" - up to 3: continue lesson + top adaptive recommendations, fallback to next AVAILABLE lessons.
  const missions = [];
  if (continueLessonId) missions.push({ type: 'CONTINUE_LESSON', lessonId: continueLessonId });
  const recos = reporting.getActiveRecommendations(childId, 3 - missions.length);
  recos.forEach((r) => missions.push({ type: 'RECOMMENDATION', ...r }));
  if (missions.length < 3) {
    outer: for (const w of worldsTree) {
      for (const s of w.subjects) {
        for (const c of s.courses) {
          for (const l of c.lessons) {
            if (l.status === 'AVAILABLE' && !missions.some((m) => m.lessonId === l.id)) {
              missions.push({ type: 'NEXT_LESSON', lessonId: l.id, title: l.title });
              if (missions.length >= 3) break outer;
            }
          }
        }
      }
    }
  }

  return {
    child: {
      id: child.id,
      nickname: child.nickname,
      avatar: child.avatar,
      totalXp: child.total_xp,
      level: child.level,
      currentStreak: child.current_streak,
      bestStreak: child.best_streak,
    },
    worlds: worldsTree,
    todayMissions: missions.slice(0, 3),
  };
}

function getLessonDetail(childId, lessonId) {
  const lesson = get('SELECT * FROM lessons WHERE id = ?', [lessonId]);
  if (!lesson || lesson.status !== 'PUBLISHED') throw ApiError.notFound('Lesson not found');
  const exercises = all('SELECT * FROM exercises WHERE lesson_id = ? ORDER BY order_no ASC', [lessonId]);
  const status = getLessonDynamicStatus(childId, lessonId);
  return {
    id: lesson.id,
    title: lesson.title,
    objective: lesson.objective,
    minPassScore: lesson.min_pass_score,
    status,
    exercises: exercises.map((e) => ({ id: e.id, title: e.title, mode: e.mode, timeLimitSec: e.time_limit_sec })),
  };
}

/**
 * Creates (or resumes) an attempt against a raw exercise, independent of any lesson context.
 * Shared by the curriculum flow (startLessonAttempt below) and the classroom flow
 * (classroom.startAssignmentAttempt), since a teacher's standalone "đề" is just an
 * Exercise with no lesson_id.
 */
function createExerciseAttempt(childId, exerciseId) {
  const exercise = get('SELECT * FROM exercises WHERE id = ?', [exerciseId]);
  if (!exercise) throw ApiError.notFound('Exercise not found');

  const existing = get(
    `SELECT * FROM attempts WHERE child_id = ? AND target_type = 'EXERCISE' AND target_id = ? AND status = 'IN_PROGRESS' ORDER BY started_at DESC LIMIT 1`,
    [childId, exerciseId]
  );
  if (existing) return { attempt: existing, resumed: true };

  const qs = all(
    `SELECT id, version, max_score FROM questions WHERE exercise_id = ? AND status = 'PUBLISHED' ORDER BY order_no ASC`,
    [exerciseId]
  );
  if (qs.length === 0) throw ApiError.notFound('Exercise has no published questions yet');

  const snapshot = qs.map((q) => ({ questionId: q.id, version: q.version, maxScore: q.max_score }));
  const attemptId = id('att');
  run(`INSERT INTO attempts (id, child_id, target_type, target_id, status, question_snapshot_json) VALUES (?,?,?,?,?,?)`, [
    attemptId,
    childId,
    'EXERCISE',
    exerciseId,
    'IN_PROGRESS',
    JSON.stringify(snapshot),
  ]);
  const attempt = get('SELECT * FROM attempts WHERE id = ?', [attemptId]);
  return { attempt, resumed: false };
}

/** UC-02: Bat dau mot bai hoc. Resumes an in-progress attempt if one exists. */
function startLessonAttempt(childId, lessonId) {
  const lesson = get('SELECT * FROM lessons WHERE id = ?', [lessonId]);
  if (!lesson || lesson.status !== 'PUBLISHED') throw ApiError.notFound('Lesson not found');

  const status = getLessonDynamicStatus(childId, lessonId);
  if (status === 'LOCKED') {
    const prereqs = all(
      `SELECT l.title, lp.min_score FROM lesson_prerequisites lp JOIN lessons l ON l.id = lp.prerequisite_lesson_id WHERE lp.lesson_id = ?`,
      [lessonId]
    );
    throw ApiError.badRequest('LESSON_LOCKED', 'Bài học đang bị khóa', {
      requiredLessons: prereqs.map((p) => ({ title: p.title, minScore: p.min_score })),
    });
  }

  const exercise = get('SELECT * FROM exercises WHERE lesson_id = ? ORDER BY order_no ASC LIMIT 1', [lessonId]);
  if (!exercise) throw ApiError.notFound('Lesson has no exercise yet');

  const { attempt, resumed } = createExerciseAttempt(childId, exercise.id);
  if (!resumed) {
    const lp = get('SELECT * FROM lesson_progress WHERE child_id = ? AND lesson_id = ?', [childId, lessonId]);
    if (!lp) {
      run(`INSERT INTO lesson_progress (child_id, lesson_id, status) VALUES (?, ?, 'IN_PROGRESS')`, [childId, lessonId]);
    } else if (lp.status !== 'COMPLETED') {
      run(`UPDATE lesson_progress SET status = 'IN_PROGRESS' WHERE child_id = ? AND lesson_id = ?`, [childId, lessonId]);
    }
  }
  return { attempt, resumed };
}

function assertAttemptOwnership(attempt, childId) {
  if (!attempt) throw ApiError.notFound('Attempt not found');
  if (attempt.child_id !== childId) throw ApiError.forbidden('Attempt does not belong to this child');
}

function getNextQuestion(childId, attemptId) {
  const attempt = get('SELECT * FROM attempts WHERE id = ?', [attemptId]);
  assertAttemptOwnership(attempt, childId);
  const snapshot = JSON.parse(attempt.question_snapshot_json);
  const answered = new Set(all('SELECT question_id FROM answer_attempts WHERE attempt_id = ?', [attemptId]).map((r) => r.question_id));
  const total = snapshot.length;
  const answeredCount = snapshot.filter((s) => answered.has(s.questionId)).length;
  const nextItem = snapshot.find((s) => !answered.has(s.questionId));
  if (!nextItem) {
    return { done: true, progress: { answered: answeredCount, total } };
  }
  const question = get('SELECT * FROM questions WHERE id = ?', [nextItem.questionId]);
  return {
    done: false,
    progress: { answered: answeredCount, total },
    question: questions.sanitizeQuestionForClient(question),
  };
}

/** PUT /attempts/:id/answers/:questionId - idempotent save; instant feedback per exercise config. */
function saveAnswer(childId, attemptId, questionId, { answer, timeMs, hintsUsed, requestHint }) {
  const attempt = get('SELECT * FROM attempts WHERE id = ?', [attemptId]);
  assertAttemptOwnership(attempt, childId);
  if (attempt.status !== 'IN_PROGRESS') {
    throw ApiError.conflict('Attempt is not in progress; answers can no longer be modified');
  }
  const snapshot = JSON.parse(attempt.question_snapshot_json);
  const snapshotItem = snapshot.find((s) => s.questionId === questionId);
  if (!snapshotItem) throw ApiError.badRequest('INVALID_QUESTION', 'Question not part of this attempt');

  const question = get('SELECT * FROM questions WHERE id = ?', [questionId]);
  const exercise = get('SELECT * FROM exercises WHERE id = ?', [attempt.target_id]);

  if (requestHint) {
    return { hint: questions.getHint(question) };
  }

  const graded = questions.gradeAnswer(question, answer);

  const existing = get('SELECT id FROM answer_attempts WHERE attempt_id = ? AND question_id = ?', [attemptId, questionId]);
  if (existing) {
    run(
      `UPDATE answer_attempts SET answer_json=?, is_correct=?, earned_score=?, max_score=?, time_ms=?, hints_used=?, updated_at=datetime('now') WHERE id = ?`,
      [JSON.stringify(answer), graded.isCorrect ? 1 : 0, graded.earnedScore, graded.maxScore, timeMs ?? null, hintsUsed ?? 0, existing.id]
    );
  } else {
    run(
      `INSERT INTO answer_attempts (id, attempt_id, question_id, question_version, answer_json, is_correct, earned_score, max_score, time_ms, hints_used)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [
        id('ans'),
        attemptId,
        questionId,
        snapshotItem.version,
        JSON.stringify(answer),
        graded.isCorrect ? 1 : 0,
        graded.earnedScore,
        graded.maxScore,
        timeMs ?? null,
        hintsUsed ?? 0,
      ]
    );
  }

  const instantFeedback = !!exercise.instant_feedback;
  return {
    saved: true,
    feedback: instantFeedback ? { isCorrect: graded.isCorrect, earnedScore: graded.earnedScore, maxScore: graded.maxScore } : null,
  };
}

/** UC-04: Nop bai va nhan ket qua. Idempotent - resubmitting a COMPLETED attempt returns the stored result. */
function submitAttempt(childId, attemptId) {
  const attempt = get('SELECT * FROM attempts WHERE id = ?', [attemptId]);
  assertAttemptOwnership(attempt, childId);

  if (attempt.status === 'COMPLETED') {
    return buildResultPayload(attempt);
  }
  if (attempt.status !== 'IN_PROGRESS') {
    throw ApiError.conflict(`Attempt cannot be submitted from status ${attempt.status}`);
  }

  const exercise = get('SELECT * FROM exercises WHERE id = ?', [attempt.target_id]);
  const lesson = exercise.lesson_id ? get('SELECT * FROM lessons WHERE id = ?', [exercise.lesson_id]) : null;
  const snapshot = JSON.parse(attempt.question_snapshot_json);

  // Fill in any skipped questions as answered-wrong so they count in the denominator (BR-SCORE-01).
  snapshot.forEach((s) => {
    const has = get('SELECT id FROM answer_attempts WHERE attempt_id = ? AND question_id = ?', [attemptId, s.questionId]);
    if (!has) {
      run(
        `INSERT INTO answer_attempts (id, attempt_id, question_id, question_version, answer_json, is_correct, earned_score, max_score, time_ms, hints_used)
         VALUES (?,?,?,?,NULL,0,0,?,0,0)`,
        [id('ans'), attemptId, s.questionId, s.version, s.maxScore]
      );
    }
  });

  const answerRows = all('SELECT * FROM answer_attempts WHERE attempt_id = ?', [attemptId]);
  const answersForScoring = answerRows.map((a) => ({
    maxScore: a.max_score,
    earnedScore: a.earned_score,
    isCorrect: !!a.is_correct,
    hintsUsed: a.hints_used,
  }));
  const totalTimeMs = answerRows.reduce((s, a) => s + (a.time_ms || 0), 0);
  const hintsUsedTotal = answerRows.reduce((s, a) => s + (a.hints_used || 0), 0);

  const scoreResult = scoring.computeAttemptScore(answersForScoring, {
    mode: exercise.mode,
    timeLimitSec: exercise.time_limit_sec,
  }, totalTimeMs);

  // Standalone teacher "đề" (assignment) exercises have no lesson -> no unlock threshold,
  // so a generic 70% is used only to decide the celebratory "passed" flag on the result screen.
  const passThreshold = lesson ? lesson.min_pass_score : 70;
  const willPass = scoreResult.normalizedScore >= passThreshold;

  let priorLessonProgress = null;
  let isFirstCompletionEver;
  let isFirstLessonCompletionEverAcrossAll = false;

  if (lesson) {
    priorLessonProgress = get('SELECT * FROM lesson_progress WHERE child_id = ? AND lesson_id = ?', [childId, lesson.id]);
    const wasAlreadyCompleted = priorLessonProgress && priorLessonProgress.status === 'COMPLETED';
    isFirstCompletionEver = !wasAlreadyCompleted && willPass;
    const priorCompletedLessonsCount = get(
      `SELECT COUNT(*) as c FROM lesson_progress WHERE child_id = ? AND status = 'COMPLETED'`,
      [childId]
    ).c;
    isFirstLessonCompletionEverAcrossAll = priorCompletedLessonsCount === 0 && willPass;
  } else {
    const priorCompleted = get(
      `SELECT id FROM attempts WHERE child_id = ? AND target_id = ? AND status = 'COMPLETED' LIMIT 1`,
      [childId, attempt.target_id]
    );
    isFirstCompletionEver = !priorCompleted;
  }

  const child = get('SELECT timezone FROM child_profiles WHERE id = ?', [childId]);
  const today = todayInTz(child.timezone);
  const isRetrySameDay = !!get(
    `SELECT id FROM attempts WHERE child_id = ? AND target_id = ? AND status = 'COMPLETED' AND date(completed_at) = date(?) LIMIT 1`,
    [childId, attempt.target_id, today]
  );

  // Qualifying activity = an exercise attempt reaching COMPLETED (BR-GAME-07), regardless of pass/fail.
  const streakResult = gamification.registerQualifyingActivity(childId);

  const exerciseHasHint = !!get(
    `SELECT 1 FROM questions WHERE exercise_id = ? AND hint_text IS NOT NULL LIMIT 1`,
    [exercise.id]
  );
  const xp = scoring.computeXp({
    normalizedScore: scoreResult.normalizedScore,
    isFirstCompletionEver,
    hintsUsedTotal,
    exerciseHasHint,
    currentStreak: streakResult.currentStreak,
    isRetrySameDay,
  });

  gamification.grantXp(childId, 'ATTEMPT', attemptId, xp, `attempt:${attemptId}:xp`);

  if (lesson) {
    transaction(() => {
      if (!priorLessonProgress) {
        run(
          `INSERT INTO lesson_progress (child_id, lesson_id, status, best_score, latest_score, completed_at) VALUES (?,?,?,?,?,?)`,
          [childId, lesson.id, willPass ? 'COMPLETED' : 'IN_PROGRESS', scoreResult.normalizedScore, scoreResult.normalizedScore, willPass ? new Date().toISOString() : null]
        );
      } else {
        const wasAlreadyCompleted = priorLessonProgress.status === 'COMPLETED';
        const bestScore = Math.max(priorLessonProgress.best_score ?? 0, scoreResult.normalizedScore);
        const newStatus = wasAlreadyCompleted || willPass ? 'COMPLETED' : 'IN_PROGRESS';
        run(
          `UPDATE lesson_progress SET status = ?, best_score = ?, latest_score = ?, completed_at = COALESCE(completed_at, ?) WHERE child_id = ? AND lesson_id = ?`,
          [newStatus, bestScore, scoreResult.normalizedScore, willPass ? new Date().toISOString() : null, childId, lesson.id]
        );
      }
    });
  }

  const awarded = gamification.evaluateAchievements(childId, {
    isFirstLessonCompletionEver: isFirstLessonCompletionEverAcrossAll,
  });

  // Compute which dependent lessons newly unlocked as a result of this completion.
  const unlockedLessons = [];
  if (lesson && willPass) {
    const dependents = all(
      `SELECT DISTINCT l.id, l.title FROM lesson_prerequisites lp JOIN lessons l ON l.id = lp.lesson_id WHERE lp.prerequisite_lesson_id = ?`,
      [lesson.id]
    );
    dependents.forEach((d) => {
      if (getLessonDynamicStatus(childId, d.id) === 'AVAILABLE') unlockedLessons.push({ id: d.id, title: d.title });
    });
  }

  reporting.updateSkillProgressForAttempt(childId, answerRows);
  reporting.refreshRecommendations(childId);

  // If this attempt belongs to a teacher-assigned homework, reflect the result on the roster too.
  const submission = get('SELECT id FROM assignment_submissions WHERE attempt_id = ?', [attemptId]);
  if (submission) {
    run(`UPDATE assignment_submissions SET status = 'COMPLETED', score = ?, submitted_at = datetime('now') WHERE id = ?`, [
      scoreResult.normalizedScore,
      submission.id,
    ]);
  }

  run(
    `UPDATE attempts SET status='COMPLETED', submitted_at=datetime('now'), completed_at=datetime('now'),
       raw_score=?, normalized_score=?, accuracy=?, hint_penalty=?, time_bonus=?, xp_earned=?,
       is_first_completion=?, hints_used_total=?, awarded_achievements_json=?, unlocked_lessons_json=?, lesson_completed=?
     WHERE id = ?`,
    [
      scoreResult.rawScore,
      scoreResult.normalizedScore,
      scoreResult.accuracy,
      scoreResult.hintPenalty,
      scoreResult.timeBonus,
      xp,
      isFirstCompletionEver ? 1 : 0,
      hintsUsedTotal,
      JSON.stringify(awarded),
      JSON.stringify(unlockedLessons),
      willPass ? 1 : 0,
      attemptId,
    ]
  );

  const updatedAttempt = get('SELECT * FROM attempts WHERE id = ?', [attemptId]);
  return buildResultPayload(updatedAttempt);
}

function buildResultPayload(attempt) {
  return {
    attemptId: attempt.id,
    status: attempt.status,
    rawScore: attempt.raw_score,
    normalizedScore: attempt.normalized_score,
    accuracy: attempt.accuracy,
    hintPenalty: attempt.hint_penalty,
    timeBonus: attempt.time_bonus,
    xpEarned: attempt.xp_earned,
    lessonCompleted: !!attempt.lesson_completed,
    awardedAchievements: attempt.awarded_achievements_json ? JSON.parse(attempt.awarded_achievements_json) : [],
    unlockedLessons: attempt.unlocked_lessons_json ? JSON.parse(attempt.unlocked_lessons_json) : [],
  };
}

function getAttemptResult(childId, attemptId) {
  const attempt = get('SELECT * FROM attempts WHERE id = ?', [attemptId]);
  assertAttemptOwnership(attempt, childId);
  if (attempt.status !== 'COMPLETED') throw ApiError.conflict('Attempt has not been submitted yet');
  return buildResultPayload(attempt);
}

module.exports = {
  getLessonDynamicStatus,
  getWorldsTree,
  getHome,
  getLessonDetail,
  createExerciseAttempt,
  startLessonAttempt,
  getNextQuestion,
  saveAnswer,
  submitAttempt,
  getAttemptResult,
};
