// Skill progress, Parent Dashboard report (UC-06, 13.*) and rule-based
// Adaptive Learning recommendations (12.2, 12.3, BR-ADAPT-*).
const { get, all, run } = require('../db');
const { id } = require('../utils/id');
const { todayInTz, daysBetween } = require('../utils/date');
const { getLessonDynamicStatus } = require('./lessonStatus');

const MIN_SAMPLES_FOR_LABEL = 5;
const MIN_ATTEMPTS_FOR_LABEL = 2;

function computeMasteryLabel(samples, attempts, rollingAccuracy) {
  if (samples < MIN_SAMPLES_FOR_LABEL || attempts < MIN_ATTEMPTS_FOR_LABEL) return 'INSUFFICIENT_DATA';
  if (rollingAccuracy >= 80) return 'STRENGTH';
  if (rollingAccuracy < 60) return 'NEEDS_PRACTICE';
  return 'DEVELOPING';
}

/** BR-ADAPT-01 difficulty band suggestion for a skill, respecting the min-sample guardrail. */
function recommendedDifficulty(samples, attempts, rollingAccuracy) {
  if (samples < MIN_SAMPLES_FOR_LABEL || attempts < MIN_ATTEMPTS_FOR_LABEL) return null;
  if (rollingAccuracy < 50) return 'EASY';
  if (rollingAccuracy <= 80) return 'MEDIUM';
  return 'HARD';
}

/** Updates skill_progress after an exercise submit, aggregating per-skill correctness for this attempt. */
function updateSkillProgressForAttempt(childId, answerRows) {
  const bySkill = new Map();
  answerRows.forEach((a) => {
    const skills = all('SELECT skill_id FROM question_skills WHERE question_id = ?', [a.question_id]);
    skills.forEach((s) => {
      const entry = bySkill.get(s.skill_id) || { correct: 0, total: 0 };
      entry.total += 1;
      if (a.is_correct) entry.correct += 1;
      bySkill.set(s.skill_id, entry);
    });
  });

  bySkill.forEach((v, skillId) => {
    const addedPoints = (v.correct / v.total) * v.total * 100; // = correct*100, kept explicit for clarity
    const existing = get('SELECT * FROM skill_progress WHERE child_id = ? AND skill_id = ?', [childId, skillId]);
    if (!existing) {
      const rollingAccuracy = addedPoints / v.total;
      run(
        `INSERT INTO skill_progress (child_id, skill_id, samples, attempts, rolling_accuracy, mastery_level, last_practiced_at)
         VALUES (?,?,?,?,?,?,datetime('now'))`,
        [childId, skillId, v.total, 1, rollingAccuracy, computeMasteryLabel(v.total, 1, rollingAccuracy)]
      );
    } else {
      const newSamples = existing.samples + v.total;
      const newRolling = (existing.rolling_accuracy * existing.samples + addedPoints) / newSamples;
      const newAttempts = existing.attempts + 1;
      run(
        `UPDATE skill_progress SET samples=?, attempts=?, rolling_accuracy=?, mastery_level=?, last_practiced_at=datetime('now')
         WHERE child_id = ? AND skill_id = ?`,
        [newSamples, newAttempts, newRolling, computeMasteryLabel(newSamples, newAttempts, newRolling), childId, skillId]
      );
    }
  });
}

/** UC-06 Parent Dashboard. Returns { insufficientData: true } rather than guessing (spec: "chưa đủ dữ liệu"). */
function computeParentReport(childId, rangeDays = 7) {
  const attempts = all(
    `SELECT * FROM attempts WHERE child_id = ? AND status = 'COMPLETED' AND completed_at >= datetime('now', ?)`,
    [childId, `-${rangeDays} days`]
  );
  const child = get('SELECT current_streak, best_streak FROM child_profiles WHERE id = ?', [childId]);

  if (attempts.length === 0) {
    return {
      rangeDays,
      insufficientData: true,
      message: 'Chưa đủ dữ liệu học tập trong khoảng thời gian này.',
      streak: child.current_streak,
    };
  }

  const attemptIds = attempts.map((a) => a.id);
  const placeholders = attemptIds.map(() => '?').join(',');
  const answerRows = all(`SELECT * FROM answer_attempts WHERE attempt_id IN (${placeholders})`, attemptIds);
  const totalActiveSeconds = Math.round(answerRows.reduce((s, a) => s + (a.time_ms || 0), 0) / 1000);
  const completedLessons = attempts.filter((a) => a.lesson_completed).length;
  const avgAccuracy = attempts.reduce((s, a) => s + (a.accuracy || 0), 0) / attempts.length;

  const skillRows = all(
    `SELECT sp.*, sk.name as skill_name FROM skill_progress sp JOIN skills sk ON sk.id = sp.skill_id WHERE sp.child_id = ?`,
    [childId]
  );
  const eligible = skillRows.filter((s) => s.samples >= MIN_SAMPLES_FOR_LABEL && s.attempts >= MIN_ATTEMPTS_FOR_LABEL);
  const strengths = eligible
    .filter((s) => s.rolling_accuracy >= 80)
    .sort((a, b) => b.rolling_accuracy - a.rolling_accuracy)
    .slice(0, 3)
    .map((s) => ({ skill: s.skill_name, accuracy: Math.round(s.rolling_accuracy) }));
  const needsPractice = eligible
    .filter((s) => s.rolling_accuracy < 60)
    .sort((a, b) => a.rolling_accuracy - b.rolling_accuracy)
    .slice(0, 3)
    .map((s) => ({ skill: s.skill_name, accuracy: Math.round(s.rolling_accuracy) }));

  const suggestions = [];
  if (needsPractice.length) suggestions.push(`Luyện thêm kỹ năng "${needsPractice[0].skill}" trong tuần này.`);
  if (child.current_streak > 0) suggestions.push(`Duy trì chuỗi ${child.current_streak} ngày học liên tiếp.`);
  if (strengths.length) suggestions.push(`Khuyến khích bé thử thách nâng cao ở "${strengths[0].skill}".`);
  if (suggestions.length === 0) suggestions.push('Tiếp tục học đều để hệ thống có đủ dữ liệu đề xuất.');

  return {
    rangeDays,
    insufficientData: false,
    minutesLearned: Math.round(totalActiveSeconds / 60),
    completedLessons,
    accuracy: Math.round(avgAccuracy),
    streak: child.current_streak,
    bestStreak: child.best_streak,
    strengths,
    needsPractice,
    suggestions: suggestions.slice(0, 3),
  };
}

/** Rule-based priority = 0.45*weakness + 0.25*recency + 0.20*curriculum_need + 0.10*engagement (12.2). */
function refreshRecommendations(childId) {
  run('DELETE FROM recommendations WHERE child_id = ?', [childId]);

  const skillRows = all('SELECT * FROM skill_progress WHERE child_id = ?', [childId]);
  if (skillRows.length === 0) return; // 12.3: not enough data yet, curriculum order handles the home page instead

  const today = todayInTz(get('SELECT timezone FROM child_profiles WHERE id = ?', [childId])?.timezone);
  const recentCount = get(
    `SELECT COUNT(*) c FROM attempts WHERE child_id = ? AND status = 'COMPLETED' AND completed_at >= datetime('now','-7 days')`,
    [childId]
  ).c;
  const engagement = Math.min(recentCount / 7, 1);

  const scored = skillRows
    .map((sp) => {
      const enough = sp.samples >= MIN_SAMPLES_FOR_LABEL && sp.attempts >= MIN_ATTEMPTS_FOR_LABEL;
      const weakness = enough ? 1 - sp.rolling_accuracy / 100 : 0.3; // neutral-low default per guardrail
      const daysSince = sp.last_practiced_at ? Math.max(0, daysBetween(sp.last_practiced_at.slice(0, 10), today)) : 14;
      const recency = Math.min(daysSince / 14, 1);

      const lessonRow = get(
        `SELECT l.id, l.title FROM lessons l
           JOIN exercises e ON e.lesson_id = l.id
           JOIN questions q ON q.exercise_id = e.id
           JOIN question_skills qs ON qs.question_id = q.id
          WHERE qs.skill_id = ? AND l.status = 'PUBLISHED'
          LIMIT 1`,
        [sp.skill_id]
      );
      const curriculumNeed = lessonRow && getLessonDynamicStatus(childId, lessonRow.id) === 'AVAILABLE' ? 1 : 0.3;

      const priority = 0.45 * weakness + 0.25 * recency + 0.2 * curriculumNeed + 0.1 * engagement;
      const reasonCode = weakness >= 0.5 ? 'WEAKNESS' : recency >= 0.7 ? 'RECENCY' : 'CURRICULUM_NEED';
      return { skillId: sp.skill_id, priority, reasonCode, lessonId: lessonRow?.id, lessonTitle: lessonRow?.title };
    })
    .filter((s) => s.lessonId)
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 5);

  scored.forEach((s) => {
    run('INSERT INTO recommendations (id, child_id, target_type, target_id, reason_code, score) VALUES (?,?,?,?,?,?)', [
      id('rec'),
      childId,
      'LESSON',
      s.lessonId,
      s.reasonCode,
      s.priority,
    ]);
  });
}

function getActiveRecommendations(childId, limit = 3) {
  const rows = all(
    `SELECT r.*, l.title as lesson_title FROM recommendations r JOIN lessons l ON l.id = r.target_id
      WHERE r.child_id = ? ORDER BY r.score DESC LIMIT ?`,
    [childId, limit]
  );
  return rows.map((r) => ({ lessonId: r.target_id, title: r.lesson_title, reasonCode: r.reason_code, score: r.score }));
}

function getSkillProgress(childId) {
  const rows = all(
    `SELECT sp.*, sk.name as skill_name, sk.code as skill_code FROM skill_progress sp JOIN skills sk ON sk.id = sp.skill_id WHERE sp.child_id = ?`,
    [childId]
  );
  return rows.map((r) => ({
    skillCode: r.skill_code,
    skillName: r.skill_name,
    samples: r.samples,
    attempts: r.attempts,
    rollingAccuracy: Math.round(r.rolling_accuracy),
    label: computeMasteryLabel(r.samples, r.attempts, r.rolling_accuracy),
    recommendedDifficulty: recommendedDifficulty(r.samples, r.attempts, r.rolling_accuracy),
  }));
}

module.exports = {
  updateSkillProgressForAttempt,
  computeParentReport,
  refreshRecommendations,
  getActiveRecommendations,
  getSkillProgress,
  computeMasteryLabel,
};
