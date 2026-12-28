// XP ledger, Level, Streak and Achievements (BR-GAME-01..07).
const { get, all, run } = require('../db');
const { id } = require('../utils/id');
const { todayInTz, daysBetween } = require('../utils/date');

/** Idempotent XP grant: same idempotencyKey never adds XP twice (BR-GAME-01). */
function grantXp(childId, sourceType, sourceId, deltaXp, idempotencyKey) {
  const existing = get('SELECT id FROM xp_ledger WHERE idempotency_key = ?', [idempotencyKey]);
  if (existing) return { applied: false };
  run('INSERT INTO xp_ledger (id, child_id, source_type, source_id, delta_xp, idempotency_key) VALUES (?,?,?,?,?,?)', [
    id('xp'),
    childId,
    sourceType,
    sourceId,
    deltaXp,
    idempotencyKey,
  ]);
  const child = get('SELECT total_xp FROM child_profiles WHERE id = ?', [childId]);
  const newTotal = child.total_xp + deltaXp;
  const level = computeLevel(newTotal);
  run('UPDATE child_profiles SET total_xp = ?, level = ? WHERE id = ?', [newTotal, level, childId]);
  return { applied: true, newTotal, level };
}

function grantWallet(childId, currency, delta, sourceType, sourceId, idempotencyKey) {
  const existing = get('SELECT id FROM wallet_ledger WHERE idempotency_key = ?', [idempotencyKey]);
  if (existing) return { applied: false };
  run(
    'INSERT INTO wallet_ledger (id, child_id, currency, delta, source_type, source_id, idempotency_key) VALUES (?,?,?,?,?,?,?)',
    [id('wal'), childId, currency, delta, sourceType, sourceId, idempotencyKey]
  );
  return { applied: true };
}

/** Level is derived from total_xp via a versioned threshold table (BR-GAME-02), never hard-coded. */
function computeLevel(totalXp) {
  const rows = all('SELECT level, min_xp FROM level_thresholds ORDER BY min_xp DESC');
  const match = rows.find((r) => totalXp >= r.min_xp);
  return match ? match.level : 1;
}

function getLevelThresholds() {
  return all('SELECT level, min_xp as minXp, unlock_hint as unlockHint FROM level_thresholds ORDER BY level ASC');
}

/**
 * Updates streak at most once per qualifying day (UC-05, TC-007).
 * Qualifying day = at least one lesson/exercise completed (BR-GAME-07).
 */
function registerQualifyingActivity(childId) {
  const child = get('SELECT current_streak, best_streak, last_active_date, timezone FROM child_profiles WHERE id = ?', [
    childId,
  ]);
  const today = todayInTz(child.timezone);
  if (child.last_active_date === today) {
    return { currentStreak: child.current_streak, bestStreak: child.best_streak, changed: false };
  }
  let nextStreak = 1;
  if (child.last_active_date) {
    const diff = daysBetween(child.last_active_date, today);
    nextStreak = diff === 1 ? child.current_streak + 1 : 1;
  }
  const bestStreak = Math.max(child.best_streak, nextStreak);
  run('UPDATE child_profiles SET current_streak = ?, best_streak = ?, last_active_date = ? WHERE id = ?', [
    nextStreak,
    bestStreak,
    today,
    childId,
  ]);
  return { currentStreak: nextStreak, bestStreak, changed: true };
}

// ---------- Achievements (BR-GAME-04: awarded once unless repeatable) ----------

function awardAchievementIfNew(childId, code) {
  const ach = get('SELECT id, repeatable FROM achievements WHERE code = ?', [code]);
  if (!ach) return null;
  const existing = get('SELECT * FROM child_achievements WHERE child_id = ? AND achievement_id = ?', [childId, ach.id]);
  if (existing && !ach.repeatable) return null;
  if (existing && ach.repeatable) {
    run('UPDATE child_achievements SET count = count + 1, awarded_at = datetime(\'now\') WHERE child_id = ? AND achievement_id = ?', [
      childId,
      ach.id,
    ]);
    return { code, newlyAwarded: false, count: existing.count + 1 };
  }
  run('INSERT INTO child_achievements (child_id, achievement_id) VALUES (?, ?)', [childId, ach.id]);
  return { code, newlyAwarded: true, count: 1 };
}

/** Evaluates the achievement rule set against current state right after an attempt completes. */
function evaluateAchievements(childId, context) {
  const awarded = [];

  // ACH_FIRST_LESSON
  if (context.isFirstLessonCompletionEver) {
    const r = awardAchievementIfNew(childId, 'ACH_FIRST_LESSON');
    if (r?.newlyAwarded) awarded.push(r);
  }

  // ACH_STREAK_7
  const child = get('SELECT current_streak FROM child_profiles WHERE id = ?', [childId]);
  if (child.current_streak >= 7) {
    const r = awardAchievementIfNew(childId, 'ACH_STREAK_7');
    if (r?.newlyAwarded) awarded.push(r);
  }

  // ACH_NO_HINT: last 10 completed attempts all with zero hints used
  const recent = all(
    `SELECT hints_used_total FROM attempts WHERE child_id = ? AND status = 'COMPLETED' ORDER BY completed_at DESC LIMIT 10`,
    [childId]
  );
  if (recent.length === 10 && recent.every((a) => a.hints_used_total === 0)) {
    const r = awardAchievementIfNew(childId, 'ACH_NO_HINT');
    if (r?.newlyAwarded) awarded.push(r);
  }

  // ACH_MATH_90: >=5 completed Toán exercises with avg normalized_score >= 90
  const mathAttempts = all(
    `SELECT a.normalized_score as score
       FROM attempts a
       JOIN exercises e ON e.id = a.target_id AND a.target_type = 'EXERCISE'
       JOIN lessons l ON l.id = e.lesson_id
       JOIN courses c ON c.id = l.course_id
       JOIN subjects s ON s.id = c.subject_id
      WHERE a.child_id = ? AND a.status = 'COMPLETED' AND s.name = 'Toán'`,
    [childId]
  );
  if (mathAttempts.length >= 5) {
    const avg = mathAttempts.reduce((sum, r) => sum + (r.score || 0), 0) / mathAttempts.length;
    if (avg >= 90) {
      const r = awardAchievementIfNew(childId, 'ACH_MATH_90');
      if (r?.newlyAwarded) awarded.push(r);
    }
  }

  return awarded;
}

module.exports = {
  grantXp,
  grantWallet,
  computeLevel,
  getLevelThresholds,
  registerQualifyingActivity,
  awardAchievementIfNew,
  evaluateAchievements,
};
