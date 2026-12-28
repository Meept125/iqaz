-- IQAZ Kids - SQLite schema (hand-written, mirrors docs/data-model-reference.prisma)
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  phone TEXT UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'PARENT', -- PARENT | ADMIN | CONTENT_EDITOR | TEACHER | STUDENT
  status TEXT NOT NULL DEFAULT 'ACTIVE', -- ACTIVE | LOCKED | DISABLED | PENDING
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS child_profiles (
  id TEXT PRIMARY KEY,
  parent_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  nickname TEXT NOT NULL,
  birth_year INTEGER,
  grade INTEGER,
  avatar TEXT,
  timezone TEXT NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
  total_xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  current_streak INTEGER NOT NULL DEFAULT 0,
  best_streak INTEGER NOT NULL DEFAULT 0,
  last_active_date TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_child_parent ON child_profiles(parent_user_id);

CREATE TABLE IF NOT EXISTS worlds (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT,
  order_no INTEGER NOT NULL DEFAULT 0,
  age_min INTEGER,
  age_max INTEGER,
  status TEXT NOT NULL DEFAULT 'PUBLISHED'
);

CREATE TABLE IF NOT EXISTS subjects (
  id TEXT PRIMARY KEY,
  world_id TEXT NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  grade_from INTEGER,
  grade_to INTEGER,
  order_no INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_subject_world ON subjects(world_id);

CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  order_no INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_course_subject ON courses(subject_id);

CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  objective TEXT,
  min_pass_score INTEGER NOT NULL DEFAULT 70,
  version INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'DRAFT',
  order_no INTEGER NOT NULL DEFAULT 0,
  cover_image_url TEXT
);
CREATE INDEX IF NOT EXISTS idx_lesson_course ON lessons(course_id);

CREATE TABLE IF NOT EXISTS lesson_prerequisites (
  id TEXT PRIMARY KEY,
  lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  prerequisite_lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  rule_type TEXT NOT NULL DEFAULT 'MIN_SCORE',
  min_score INTEGER NOT NULL DEFAULT 70,
  UNIQUE(lesson_id, prerequisite_lesson_id)
);

CREATE TABLE IF NOT EXISTS exercises (
  id TEXT PRIMARY KEY,
  -- NULL lesson_id = a standalone "đề" authored by a teacher (classroom feature), not part of
  -- the World/Subject/Course curriculum tree. Exactly one of lesson_id/owner_teacher_id is set.
  lesson_id TEXT REFERENCES lessons(id) ON DELETE CASCADE,
  owner_teacher_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'PRACTICE',
  time_limit_sec INTEGER,
  order_no INTEGER NOT NULL DEFAULT 0,
  instant_feedback INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_exercise_lesson ON exercises(lesson_id);
CREATE INDEX IF NOT EXISTS idx_exercise_teacher ON exercises(owner_teacher_id);

CREATE TABLE IF NOT EXISTS skills (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  subject_id TEXT REFERENCES subjects(id),
  parent_skill_id TEXT
);

CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  exercise_id TEXT REFERENCES exercises(id) ON DELETE SET NULL,
  type TEXT NOT NULL,
  prompt TEXT NOT NULL,
  content_json TEXT NOT NULL,
  answer_json TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'MEDIUM',
  version INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'DRAFT',
  hint_text TEXT,
  max_score INTEGER NOT NULL DEFAULT 1,
  order_no INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_question_exercise ON questions(exercise_id);

CREATE TABLE IF NOT EXISTS question_skills (
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  weight REAL NOT NULL DEFAULT 1,
  PRIMARY KEY (question_id, skill_id)
);

CREATE TABLE IF NOT EXISTS attempts (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL, -- LESSON | EXERCISE
  target_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'CREATED',
  question_snapshot_json TEXT NOT NULL,
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  submitted_at TEXT,
  completed_at TEXT,
  raw_score REAL,
  normalized_score REAL,
  accuracy REAL,
  hint_penalty REAL DEFAULT 0,
  time_bonus REAL DEFAULT 0,
  xp_earned INTEGER DEFAULT 0,
  is_first_completion INTEGER DEFAULT 0,
  hints_used_total INTEGER DEFAULT 0,
  awarded_achievements_json TEXT,
  unlocked_lessons_json TEXT,
  lesson_completed INTEGER DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_attempt_child ON attempts(child_id);
CREATE INDEX IF NOT EXISTS idx_attempt_target ON attempts(target_id);

CREATE TABLE IF NOT EXISTS answer_attempts (
  id TEXT PRIMARY KEY,
  attempt_id TEXT NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id),
  question_version INTEGER NOT NULL,
  answer_json TEXT,
  is_correct INTEGER,
  earned_score REAL NOT NULL DEFAULT 0,
  max_score REAL NOT NULL DEFAULT 1,
  time_ms INTEGER,
  hints_used INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(attempt_id, question_id)
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'LOCKED',
  best_score REAL,
  latest_score REAL,
  completed_at TEXT,
  PRIMARY KEY (child_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS skill_progress (
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  samples INTEGER NOT NULL DEFAULT 0,
  attempts INTEGER NOT NULL DEFAULT 0,
  rolling_accuracy REAL NOT NULL DEFAULT 0,
  mastery_level TEXT NOT NULL DEFAULT 'DEVELOPING',
  last_practiced_at TEXT,
  PRIMARY KEY (child_id, skill_id)
);

CREATE TABLE IF NOT EXISTS xp_ledger (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL,
  source_id TEXT NOT NULL,
  delta_xp INTEGER NOT NULL,
  idempotency_key TEXT UNIQUE NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_xp_child ON xp_ledger(child_id);

CREATE TABLE IF NOT EXISTS wallet_ledger (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  currency TEXT NOT NULL DEFAULT 'STAR',
  delta INTEGER NOT NULL,
  source_type TEXT NOT NULL,
  source_id TEXT NOT NULL,
  idempotency_key TEXT UNIQUE NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_wallet_child ON wallet_ledger(child_id);

CREATE TABLE IF NOT EXISTS achievements (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  condition_json TEXT NOT NULL,
  repeatable INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS child_achievements (
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  awarded_at TEXT NOT NULL DEFAULT (datetime('now')),
  count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (child_id, achievement_id)
);

CREATE TABLE IF NOT EXISTS daily_challenges (
  id TEXT PRIMARY KEY,
  challenge_date TEXT NOT NULL,
  grade_band TEXT NOT NULL,
  config_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(challenge_date, grade_band)
);

CREATE TABLE IF NOT EXISTS child_daily_challenges (
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  daily_challenge_id TEXT NOT NULL REFERENCES daily_challenges(id) ON DELETE CASCADE,
  completed_at TEXT,
  rewarded_at TEXT,
  PRIMARY KEY (child_id, daily_challenge_id)
);

CREATE TABLE IF NOT EXISTS assessment_tests (
  id TEXT PRIMARY KEY,
  age_band TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PUBLISHED',
  total_questions INTEGER NOT NULL DEFAULT 25
);

CREATE TABLE IF NOT EXISTS assessment_questions (
  id TEXT PRIMARY KEY,
  assessment_id TEXT NOT NULL REFERENCES assessment_tests(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id),
  order_no INTEGER NOT NULL DEFAULT 0,
  dimension_weights_json TEXT NOT NULL,
  UNIQUE(assessment_id, question_id)
);

CREATE TABLE IF NOT EXISTS assessment_attempts (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  assessment_id TEXT NOT NULL REFERENCES assessment_tests(id),
  version INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'CREATED',
  result_json TEXT,
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  submitted_at TEXT,
  completed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_assess_attempt_child ON assessment_attempts(child_id);

CREATE TABLE IF NOT EXISTS assessment_answers (
  id TEXT PRIMARY KEY,
  assessment_attempt_id TEXT NOT NULL REFERENCES assessment_attempts(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  answer_json TEXT,
  is_correct INTEGER,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(assessment_attempt_id, question_id)
);

CREATE TABLE IF NOT EXISTS recommendations (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  reason_code TEXT NOT NULL,
  score REAL NOT NULL,
  expires_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_reco_child ON recommendations(child_id);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  child_id TEXT REFERENCES child_profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  read_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  before_json TEXT,
  after_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS level_thresholds (
  level INTEGER PRIMARY KEY,
  min_xp INTEGER NOT NULL,
  unlock_hint TEXT
);

-- ---------- Classroom feature: Teacher opens a class, students join, teacher assigns "đề" ----------

CREATE TABLE IF NOT EXISTS classes (
  id TEXT PRIMARY KEY,
  teacher_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  grade INTEGER,
  join_code TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE', -- ACTIVE | ARCHIVED
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_class_teacher ON classes(teacher_user_id);

CREATE TABLE IF NOT EXISTS class_members (
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  joined_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (class_id, child_id)
);
CREATE INDEX IF NOT EXISTS idx_class_member_child ON class_members(child_id);

CREATE TABLE IF NOT EXISTS assignments (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  exercise_id TEXT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  instructions TEXT,
  due_at TEXT,
  status TEXT NOT NULL DEFAULT 'PUBLISHED', -- PUBLISHED | ARCHIVED
  created_by_teacher_id TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_assignment_class ON assignments(class_id);

CREATE TABLE IF NOT EXISTS assignment_submissions (
  id TEXT PRIMARY KEY,
  assignment_id TEXT NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  attempt_id TEXT REFERENCES attempts(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'NOT_STARTED', -- NOT_STARTED | IN_PROGRESS | COMPLETED
  score REAL,
  submitted_at TEXT,
  UNIQUE(assignment_id, child_id)
);
CREATE INDEX IF NOT EXISTS idx_submission_child ON assignment_submissions(child_id);
