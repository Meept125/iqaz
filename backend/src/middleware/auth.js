const { verifyUserToken, verifyChildToken } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');
const { get } = require('../db');

function getBearerToken(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  return token;
}

/** Requires a valid parent/admin/editor user access token. Sets req.user = {id, role}. */
function authUser(req, res, next) {
  const token = getBearerToken(req);
  if (!token) return next(ApiError.unauthorized('Missing access token'));
  try {
    const payload = verifyUserToken(token);
    const user = get('SELECT id, role, status FROM users WHERE id = ?', [payload.sub]);
    if (!user) return next(ApiError.unauthorized('User not found'));
    if (user.status !== 'ACTIVE') return next(ApiError.forbidden('Account is not active'));
    req.user = { id: user.id, role: user.role };
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Requires a valid child-context token (issued via POST /children/:id/select).
 * Sets req.child = { id, parentUserId }. This is what makes active_child_id
 * server-determined per BR-AUTH-01, instead of trusting a client-sent childId.
 */
function authChild(req, res, next) {
  const token = getBearerToken(req);
  if (!token) return next(ApiError.unauthorized('Missing child session token'));
  try {
    const payload = verifyChildToken(token);
    const child = get('SELECT id, parent_user_id FROM child_profiles WHERE id = ?', [payload.sub]);
    if (!child) return next(ApiError.unauthorized('Child profile not found'));
    req.child = { id: child.id, parentUserId: child.parent_user_id };
    next();
  } catch (err) {
    next(err);
  }
}

function requireRole(...roles) {
  return function (req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(ApiError.forbidden('Insufficient permissions'));
    }
    next();
  };
}

module.exports = { authUser, authChild, requireRole };
