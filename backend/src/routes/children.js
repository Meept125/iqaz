const express = require('express');
const { z } = require('zod');
const { get, all, run } = require('../db');
const { id } = require('../utils/id');
const { signChildToken } = require('../utils/jwt');
const { hashPassword, verifyPassword } = require('../utils/password');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { authUser, authChild, requireRole } = require('../middleware/auth');
const learning = require('../services/learning');
const reporting = require('../services/reporting');

const router = express.Router();

function assertParentOwnsChild(parentUserId, childId) {
  const child = get('SELECT * FROM child_profiles WHERE id = ?', [childId]);
  if (!child) throw ApiError.notFound('Child profile not found');
  if (child.parent_user_id !== parentUserId) throw ApiError.forbidden('Không sở hữu hồ sơ trẻ này');
  return child;
}

// FR-003/FR-004: Parent manages Child Profiles; a child only ever sees the profile it was scoped to.
router.get(
  '/',
  authUser,
  requireRole('PARENT', 'ADMIN'),
  asyncHandler(async (req, res) => {
    const children = all('SELECT * FROM child_profiles WHERE parent_user_id = ? ORDER BY created_at ASC', [req.user.id]);
    res.json({ children });
  })
);

const createChildSchema = z.object({
  nickname: z.string().min(1).max(40),
  birthYear: z.number().int().optional(),
  grade: z.number().int().min(0).max(5).optional(),
  avatar: z.string().optional(),
  timezone: z.string().optional(),
});

router.post(
  '/',
  authUser,
  requireRole('PARENT', 'ADMIN'),
  asyncHandler(async (req, res) => {
    const d = createChildSchema.parse(req.body);
    const childId = id('chd');
    run('INSERT INTO child_profiles (id, parent_user_id, nickname, birth_year, grade, avatar, timezone) VALUES (?,?,?,?,?,?,?)', [
      childId,
      req.user.id,
      d.nickname,
      d.birthYear ?? null,
      d.grade ?? null,
      d.avatar ?? null,
      d.timezone || 'Asia/Ho_Chi_Minh',
    ]);
    res.status(201).json({ child: get('SELECT * FROM child_profiles WHERE id = ?', [childId]) });
  })
);

// UC-01 step 4: parent selects a Child Profile -> server issues a scoped child token (BR-AUTH-01).
router.post(
  '/:id/select',
  authUser,
  requireRole('PARENT', 'ADMIN'),
  asyncHandler(async (req, res) => {
    const child = assertParentOwnsChild(req.user.id, req.params.id);
    const token = signChildToken({ childId: child.id, parentUserId: req.user.id });
    res.json({ childToken: token, child });
  })
);

// Hồ sơ (UC mới): bé tự đổi avatar/biệt danh cho hồ sơ của chính mình.
const updateChildSchema = z.object({
  nickname: z.string().min(1).max(40).optional(),
  avatar: z.string().min(1).max(8).optional(),
});

router.patch(
  '/:id',
  authChild,
  asyncHandler(async (req, res) => {
    if (req.child.id !== req.params.id) throw ApiError.forbidden('Token không khớp hồ sơ trẻ này');
    const d = updateChildSchema.parse(req.body);
    if (d.nickname !== undefined) run('UPDATE child_profiles SET nickname = ? WHERE id = ?', [d.nickname, req.params.id]);
    if (d.avatar !== undefined) run('UPDATE child_profiles SET avatar = ? WHERE id = ?', [d.avatar, req.params.id]);
    res.json({ child: get('SELECT * FROM child_profiles WHERE id = ?', [req.params.id]) });
  })
);

// Thông tin tài khoản đăng nhập gắn với hồ sơ trẻ (email/số điện thoại của user sở hữu -
// chính bé nếu là tài khoản STUDENT tự đăng ký, hoặc phụ huynh nếu là hồ sơ con của phụ huynh).
router.get(
  '/:id/account',
  authChild,
  asyncHandler(async (req, res) => {
    if (req.child.id !== req.params.id) throw ApiError.forbidden('Token không khớp hồ sơ trẻ này');
    const owner = get('SELECT id, email, phone, role FROM users WHERE id = ?', [req.child.parentUserId]);
    res.json({ account: owner });
  })
);

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự'),
});

router.post(
  '/:id/change-password',
  authChild,
  asyncHandler(async (req, res) => {
    if (req.child.id !== req.params.id) throw ApiError.forbidden('Token không khớp hồ sơ trẻ này');
    const d = changePasswordSchema.parse(req.body);
    const owner = get('SELECT * FROM users WHERE id = ?', [req.child.parentUserId]);
    if (!owner) throw ApiError.notFound('Không tìm thấy tài khoản');
    const ok = await verifyPassword(d.currentPassword, owner.password_hash);
    if (!ok) throw ApiError.unauthorized('Mật khẩu hiện tại không đúng');
    const newHash = await hashPassword(d.newPassword);
    run('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, owner.id]);
    res.json({ ok: true });
  })
);

router.get(
  '/:id/home',
  authChild,
  asyncHandler(async (req, res) => {
    if (req.child.id !== req.params.id) throw ApiError.forbidden('Token không khớp hồ sơ trẻ này');
    res.json(learning.getHome(req.child.id));
  })
);

router.get(
  '/:id/progress',
  authChild,
  asyncHandler(async (req, res) => {
    if (req.child.id !== req.params.id) throw ApiError.forbidden('Token không khớp hồ sơ trẻ này');
    res.json({ skills: reporting.getSkillProgress(req.child.id) });
  })
);

router.get(
  '/:id/recommendations',
  authChild,
  asyncHandler(async (req, res) => {
    if (req.child.id !== req.params.id) throw ApiError.forbidden('Token không khớp hồ sơ trẻ này');
    res.json({ recommendations: reporting.getActiveRecommendations(req.child.id, 5) });
  })
);

// UC-06: parent-facing report - uses the PARENT's own token + ownership check, not a child token.
router.get(
  '/:id/parent-report',
  authUser,
  requireRole('PARENT', 'ADMIN'),
  asyncHandler(async (req, res) => {
    assertParentOwnsChild(req.user.id, req.params.id);
    const rangeDays = req.query.rangeDays ? Number(req.query.rangeDays) : 7;
    res.json(reporting.computeParentReport(req.params.id, rangeDays));
  })
);

module.exports = router;
