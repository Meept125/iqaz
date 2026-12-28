require('dotenv').config();

module.exports = {
  port: Number(process.env.PORT || 4000),
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:4173,http://127.0.0.1:5173,http://127.0.0.1:4173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-me',
  jwtAccessTtl: process.env.JWT_ACCESS_TTL || '30m',
  childTokenSecret: process.env.CHILD_TOKEN_SECRET || 'dev-child-secret-change-me',
  childTokenTtl: process.env.CHILD_TOKEN_TTL || '12h',
  defaultLessonPassThreshold: Number(process.env.DEFAULT_LESSON_PASS_THRESHOLD || 70),
  xpRate: Number(process.env.XP_RATE || 0.5),
};
