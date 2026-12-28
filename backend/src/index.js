const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
const env = require('./config/env');
require('./db'); // ensures schema is applied before routes are wired

const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const authRoutes = require('./routes/auth');
const childrenRoutes = require('./routes/children');
const learningRoutes = require('./routes/learning');
const attemptsRoutes = require('./routes/attempts');
const assessmentsRoutes = require('./routes/assessments');
const adminRoutes = require('./routes/admin');
const classroomRoutes = require('./routes/classroom');
const uploadsRoutes = require('./routes/uploads');

const app = express();

// Trên Render, app nằm sau reverse proxy HTTPS: cần tin header X-Forwarded-Proto để URL ảnh/âm
// thanh tải lên (routes/uploads.js) là https.
if (process.env.RENDER) app.set('trust proxy', 1);

function isSameOrigin(req, origin) {
  try {
    return new URL(origin).host === req.get('host');
  } catch {
    return false;
  }
}

app.use(
  cors((req, callback) => {
    // Allow non-browser requests (no Origin header), the frontend served by this same server,
    // and any configured dev origin.
    const origin = req.get('origin');
    if (!origin || isSameOrigin(req, origin) || env.corsOrigins.includes(origin) || env.corsOrigins.includes('*')) {
      return callback(null, { origin: true });
    }
    return callback(new Error(`Origin not allowed by CORS: ${origin}`));
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// Ảnh giáo viên tải lên cho câu hỏi IMAGE_CHOICE (xem routes/uploads.js) được phục vụ tĩnh tại đây.
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'iqaz-kids-backend', time: new Date().toISOString() }));

app.use('/api/auth', authRoutes);
app.use('/api/children', childrenRoutes);
app.use('/api', learningRoutes); // /api/worlds, /api/lessons/:id, /api/lessons/:id/attempts
app.use('/api/attempts', attemptsRoutes);
app.use('/api', assessmentsRoutes); // /api/assessments, /api/assessment-attempts/*
app.use('/api/admin', adminRoutes);
app.use('/api', classroomRoutes); // /api/teacher/*, /api/student/* (Classroom: classes, "đề", assignments)
app.use('/api', uploadsRoutes); // /api/teacher/uploads/image

// Khi frontend đã được build (frontend/dist), phục vụ luôn tại đây để chỉ cần một địa chỉ web.
// Các đường dẫn của React Router (vd /home, /teacher) đều trả về index.html.
const frontendDist = path.join(__dirname, '..', '..', 'frontend', 'dist');
if (fs.existsSync(path.join(frontendDist, 'index.html'))) {
  app.use(express.static(frontendDist));
  app.get(/^\/(?!api(\/|$)|uploads(\/|$)|assets(\/|$))/, (req, res) => res.sendFile(path.join(frontendDist, 'index.html')));
}

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`IQAZ Kids backend listening on http://localhost:${env.port}`);
});
