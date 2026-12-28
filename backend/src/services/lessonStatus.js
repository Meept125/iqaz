// Extracted so learning.js and reporting.js can both use it without a circular require.
const { get, all } = require('../db');

function getLessonDynamicStatus(childId, lessonId) {
  const progress = get('SELECT status, best_score FROM lesson_progress WHERE child_id = ? AND lesson_id = ?', [
    childId,
    lessonId,
  ]);
  if (progress && progress.status === 'COMPLETED') return 'COMPLETED';
  if (progress && progress.status === 'IN_PROGRESS') return 'IN_PROGRESS';

  const prereqs = all('SELECT prerequisite_lesson_id, min_score FROM lesson_prerequisites WHERE lesson_id = ?', [
    lessonId,
  ]);
  if (prereqs.length === 0) return 'AVAILABLE';
  const allMet = prereqs.every((p) => {
    const pp = get('SELECT status, best_score FROM lesson_progress WHERE child_id = ? AND lesson_id = ?', [
      childId,
      p.prerequisite_lesson_id,
    ]);
    return pp && pp.status === 'COMPLETED' && (pp.best_score ?? 0) >= p.min_score;
  });
  return allMet ? 'AVAILABLE' : 'LOCKED';
}

module.exports = { getLessonDynamicStatus };
