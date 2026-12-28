// Implements section 8.1 (scoring formula) and 8.2 (XP formula) of the spec.
const env = require('../config/env');

const HINT_PENALTY_RATIO = 0.15; // fraction of a question's maxScore lost per hint used on it
const TIME_BONUS_POOL_RATIO = 0.1; // up to +10% of maxPossible when a timed exercise finishes early
const FIRST_COMPLETION_BONUS_XP = 20;
const NO_HINT_BONUS_XP = 5;
const STREAK_BONUS_XP_PER_DAY = 2;
const STREAK_BONUS_CAP_DAYS = 7;
const RETRY_SAME_DAY_XP_RATIO = 0.3; // BR: chống farm - retry cùng bài trong ngày chỉ nhận 20-40%

/**
 * BaseScore/Accuracy/HintPenalty/TimeBonus/FinalScore/NormalizedScore per section 8.1.
 * @param {Array<{maxScore:number, earnedScore:number, isCorrect:boolean, hintsUsed:number}>} answers
 * @param {{mode:string, timeLimitSec:number|null}} exercise
 * @param {number} totalTimeMs
 */
function computeAttemptScore(answers, exercise, totalTimeMs) {
  const scorable = answers; // MVP: all questions are scorable
  const maxPossible = scorable.reduce((s, a) => s + a.maxScore, 0) || 1;
  const rawScore = scorable.reduce((s, a) => s + a.earnedScore, 0);
  const correctItems = scorable.filter((a) => a.isCorrect).length;
  const accuracy = scorable.length ? (correctItems / scorable.length) * 100 : 0;
  const hintPenalty = scorable.reduce((s, a) => s + a.hintsUsed * HINT_PENALTY_RATIO * a.maxScore, 0);

  let timeBonus = 0;
  const isTimed = exercise.mode === 'TIMED' && exercise.timeLimitSec;
  if (isTimed) {
    const limitMs = exercise.timeLimitSec * 1000;
    const remainingRatio = Math.max(0, (limitMs - totalTimeMs) / limitMs);
    timeBonus = remainingRatio * maxPossible * TIME_BONUS_POOL_RATIO;
  }

  const maxWithBonus = maxPossible + (isTimed ? maxPossible * TIME_BONUS_POOL_RATIO : 0);
  const finalScore = Math.min(maxWithBonus, Math.max(0, rawScore - hintPenalty + timeBonus));
  const normalizedScore = Math.min(100, (finalScore / maxPossible) * 100);

  return {
    rawScore,
    maxPossible,
    correctItems,
    scorableCount: scorable.length,
    accuracy,
    hintPenalty,
    timeBonus,
    finalScore,
    normalizedScore,
  };
}

/**
 * XP cơ bản = round(normalized_score * XP_RATE) + bonuses (section 8.2).
 * @param {{normalizedScore:number, isFirstCompletionEver:boolean, hintsUsedTotal:number, exerciseHasHint:boolean, currentStreak:number, isRetrySameDay:boolean}} p
 */
function computeXp(p) {
  let xp = Math.round(p.normalizedScore * env.xpRate);
  if (p.isFirstCompletionEver) xp += FIRST_COMPLETION_BONUS_XP;
  if (p.exerciseHasHint && p.hintsUsedTotal === 0) xp += NO_HINT_BONUS_XP;
  xp += Math.min(p.currentStreak, STREAK_BONUS_CAP_DAYS) * STREAK_BONUS_XP_PER_DAY;
  if (p.isRetrySameDay) xp = Math.round(xp * RETRY_SAME_DAY_XP_RATIO);
  return Math.max(0, xp);
}

module.exports = { computeAttemptScore, computeXp };
