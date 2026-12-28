const express = require('express');
const { z } = require('zod');
const rateLimit = require('express-rate-limit');
const { get, run, transaction } = require('../db');
const { id } = require('../utils/id');
const { hashPassword, verifyPassword } = require('../utils/password');
const { signUserToken, signChildToken, verifyUserToken } = require('../utils/jwt');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { authUser } = require('../middleware/auth');

const router = express.Router();

// SEC-01: rate limit login to slow down credential stuffing.
// Trên Render, lấy IP thật của người dùng do Cloudflare gắn vào, tránh việc mọi người dùng chung
// một giới hạn vì cùng đi qua một proxy.
const clientIp = (req) => (process.env.RENDER && req.get('cf-connecting-ip')) || req.ip;

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: clientIp,
});
// Rộng hơn đăng nhập vì cả một lớp học có thể vào cùng lúc từ chung một mạng.
const guestLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false, keyGenerator: clientIp });

// Khách: tài khoản STUDENT chưa có email/số điện thoại nên không thể đăng nhập lại, chỉ dùng
// được bằng token lưu trên thiết bị đó.
const GUEST_TTL = '30d';

function guestFromRequest(req) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  try {
    const user = get("SELECT * FROM users WHERE id = ? AND role = 'STUDENT' AND status = 'ACTIVE'", [verifyUserToken(token).sub]);
    return user && !user.email && !user.phone ? user : null;
  } catch {
    return null;
  }
}

// Học không cần đăng nhập: mỗi thiết bị nhận một hồ sơ riêng.
router.post(
  '/guest',
  guestLimiter,
  asyncHandler(async (req, res) => {
    const userId = id('usr');
    const childId = id('chd');
    transaction(() => {
      run("INSERT INTO users (id, password_hash, role) VALUES (?, '!guest', 'STUDENT')", [userId]);
      run('INSERT INTO child_profiles (id, parent_user_id, nickname, grade, avatar) VALUES (?,?,?,?,?)', [childId, userId, 'Bé', 1, '🦊']);
    });
    const user = get('SELECT id, email, phone, role, status FROM users WHERE id = ?', [userId]);
    res.status(201).json({
      token: signUserToken(user, GUEST_TTL),
      user,
      childToken: signChildToken({ childId, parentUserId: userId }, GUEST_TTL),
      child: get('SELECT * FROM child_profiles WHERE id = ?', [childId]),
    });
  })
);

// Role picker on the profile creation flow: Học sinh (STUDENT) / Thầy giáo (TEACHER) / Phụ huynh (PARENT).
// ADMIN/CONTENT_EDITOR are not selectable via public registration (seeded/created separately).
const registerSchema = z
  .object({
    email: z.string().email().optional(),
    phone: z.string().min(6).optional(),
    password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự'),
    role: z.enum(['PARENT', 'STUDENT', 'TEACHER']).optional(),
    // Required only when role = STUDENT: used to auto-create the child's own profile
    // and skip straight to a child-scoped session (no separate "chọn hồ sơ trẻ" step needed).
    nickname: z.string().min(1).max(40).optional(),
    grade: z.number().int().min(0).max(12).optional(),
  })
  .refine((d) => d.email || d.phone, { message: 'Cần email hoặc số điện thoại' })
  .refine((d) => d.role !== 'STUDENT' || !!d.nickname, {
    message: 'Học sinh cần nhập biệt danh (nickname)',
    path: ['nickname'],
  });

// FR-001: register by email/phone. FR-002: login/logout/refresh handled via short-lived JWT.
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const data = registerSchema.parse(req.body);
    if (data.email && get('SELECT id FROM users WHERE email = ?', [data.email])) {
      throw ApiError.conflict('Email đã được sử dụng');
    }
    if (data.phone && get('SELECT id FROM users WHERE phone = ?', [data.phone])) {
      throw ApiError.conflict('Số điện thoại đã được sử dụng');
    }
    const passwordHash = await hashPassword(data.password);
    const role = data.role || 'PARENT';

    // Khách đăng ký thành học sinh: nâng cấp chính hồ sơ đang học để giữ nguyên tiến độ.
    const guest = role === 'STUDENT' ? guestFromRequest(req) : null;
    if (guest) {
      run('UPDATE users SET email = ?, phone = ?, password_hash = ? WHERE id = ?', [data.email || null, data.phone || null, passwordHash, guest.id]);
      const own = get('SELECT id FROM child_profiles WHERE parent_user_id = ? ORDER BY created_at ASC LIMIT 1', [guest.id]);
      run('UPDATE child_profiles SET nickname = ?, grade = ? WHERE id = ?', [data.nickname, data.grade ?? null, own.id]);
      const user = get('SELECT id, email, phone, role, status FROM users WHERE id = ?', [guest.id]);
      return res.status(201).json({
        token: signUserToken(user),
        user,
        childToken: signChildToken({ childId: own.id, parentUserId: guest.id }),
        child: get('SELECT * FROM child_profiles WHERE id = ?', [own.id]),
      });
    }

    const userId = id('usr');
    run('INSERT INTO users (id, email, phone, password_hash, role) VALUES (?,?,?,?,?)', [
      userId,
      data.email || null,
      data.phone || null,
      passwordHash,
      role,
    ]);
    const user = get('SELECT id, email, phone, role, status FROM users WHERE id = ?', [userId]);
    const token = signUserToken(user);

    // STUDENT registers directly as their own child profile - no parent account needed,
    // so we auto-create the profile (self-owned: parent_user_id = the student's own user id)
    // and issue a child token immediately, same shape as POST /children/:id/select.
    if (role === 'STUDENT') {
      const childId = id('chd');
      run('INSERT INTO child_profiles (id, parent_user_id, nickname, grade) VALUES (?,?,?,?)', [
        childId,
        userId,
        data.nickname,
        data.grade ?? null,
      ]);
      const child = get('SELECT * FROM child_profiles WHERE id = ?', [childId]);
      const childToken = signChildToken({ childId: child.id, parentUserId: userId });
      return res.status(201).json({ token, user, childToken, child });
    }

    res.status(201).json({ token, user });
  })
);

const loginSchema = z
  .object({
    email: z.string().email().optional(),
    phone: z.string().optional(),
    password: z.string(),
  })
  .refine((d) => d.email || d.phone, { message: 'Cần email hoặc số điện thoại' });

router.post(
  '/login',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const data = loginSchema.parse(req.body);
    const user = data.email
      ? get('SELECT * FROM users WHERE email = ?', [data.email])
      : get('SELECT * FROM users WHERE phone = ?', [data.phone]);
    // UC-01 alt flow: generic error, never reveal whether the account exists.
    const genericError = () => ApiError.unauthorized('Email/số điện thoại hoặc mật khẩu không đúng');
    if (!user) throw genericError();
    const ok = await verifyPassword(data.password, user.password_hash);
    if (!ok) throw genericError();
    if (user.status === 'LOCKED') throw ApiError.forbidden('Tài khoản đang bị khóa');
    if (user.status !== 'ACTIVE') throw ApiError.forbidden('Tài khoản chưa được kích hoạt');
    const token = signUserToken(user);
    const publicUser = { id: user.id, email: user.email, phone: user.phone, role: user.role, status: user.status };

    // A STUDENT logs in straight into their own (self-owned) child profile - skip
    // the "chọn hồ sơ trẻ" step that PARENT accounts still go through.
    if (user.role === 'STUDENT') {
      const child = get('SELECT * FROM child_profiles WHERE parent_user_id = ? ORDER BY created_at ASC LIMIT 1', [user.id]);
      if (child) {
        const childToken = signChildToken({ childId: child.id, parentUserId: user.id });
        return res.json({ token, user: publicUser, childToken, child });
      }
    }

    res.json({ token, user: publicUser });
  })
);

router.get(
  '/me',
  authUser,
  asyncHandler(async (req, res) => {
    const user = get('SELECT id, email, phone, role, status, created_at FROM users WHERE id = ?', [req.user.id]);
    res.json({ user });
  })
);

module.exports = router;
