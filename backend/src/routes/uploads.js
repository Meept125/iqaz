const express = require('express');
const path = require('path');
const fs = require('fs');
const { nanoid } = require('nanoid');
const multer = require('multer');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { authUser, requireRole } = require('../middleware/auth');

const router = express.Router();

// Ảnh/âm thanh giáo viên tải lên cho câu hỏi (minh họa đề bài, đáp án IMAGE_CHOICE/AUDIO_CHOICE)
// thay vì phải tự host file và dán URL/JSON. Lưu trực tiếp trên đĩa của backend, phục vụ tĩnh qua
// /uploads/<file> (xem src/index.js).
const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function buildUploadRoute({ routePath, fieldName, allowedMimeToExt, maxBytes, tooLargeMessage, badTypeMessage, noFileMessage }) {
  const allowedMime = new Set(Object.keys(allowedMimeToExt));
  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    filename: (req, file, cb) => cb(null, `${nanoid()}${allowedMimeToExt[file.mimetype] || ''}`),
  });
  const upload = multer({
    storage,
    limits: { fileSize: maxBytes },
    fileFilter: (req, file, cb) => {
      if (!allowedMime.has(file.mimetype)) return cb(ApiError.badRequest('INVALID_FILE_TYPE', badTypeMessage));
      cb(null, true);
    },
  });

  router.post(
    routePath,
    authUser,
    requireRole('TEACHER', 'ADMIN', 'CONTENT_EDITOR'),
    (req, res, next) => {
      upload.single(fieldName)(req, res, (err) => {
        if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
          return next(ApiError.badRequest('FILE_TOO_LARGE', tooLargeMessage));
        }
        if (err) return next(err);
        next();
      });
    },
    asyncHandler(async (req, res) => {
      if (!req.file) throw ApiError.badRequest('NO_FILE', noFileMessage);
      const url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
      res.status(201).json({ url });
    })
  );
}

buildUploadRoute({
  routePath: '/teacher/uploads/image',
  fieldName: 'image',
  allowedMimeToExt: { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', 'image/gif': '.gif' },
  maxBytes: 5 * 1024 * 1024, // 5MB - đủ cho ảnh minh họa câu hỏi trẻ em
  tooLargeMessage: 'Ảnh quá lớn (tối đa 5MB)',
  badTypeMessage: 'Chỉ chấp nhận file ảnh (PNG, JPG, WEBP, GIF)',
  noFileMessage: 'Chưa chọn file ảnh',
});

buildUploadRoute({
  routePath: '/teacher/uploads/audio',
  fieldName: 'audio',
  allowedMimeToExt: {
    'audio/mpeg': '.mp3',
    'audio/wav': '.wav',
    'audio/x-wav': '.wav',
    'audio/ogg': '.ogg',
    'audio/webm': '.weba',
    'audio/mp4': '.m4a',
    'audio/x-m4a': '.m4a',
    'audio/aac': '.aac',
  },
  maxBytes: 10 * 1024 * 1024, // 10MB - đủ cho 1 đoạn âm thanh ngắn minh họa/đáp án
  tooLargeMessage: 'File âm thanh quá lớn (tối đa 10MB)',
  badTypeMessage: 'Chỉ chấp nhận file âm thanh (MP3, WAV, OGG, M4A, AAC)',
  noFileMessage: 'Chưa chọn file âm thanh',
});

module.exports = router;
