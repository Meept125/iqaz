const jwt = require('jsonwebtoken');
const env = require('../config/env');

function signUserToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, type: 'USER' }, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessTtl,
  });
}

function verifyUserToken(token) {
  return jwt.verify(token, env.jwtAccessSecret);
}

/** Child-scoped token, issued after a parent selects a Child Profile (UC-01). */
function signChildToken({ childId, parentUserId }) {
  return jwt.sign(
    { sub: childId, parentUserId, type: 'CHILD_CONTEXT', role: 'CHILD_CONTEXT' },
    env.childTokenSecret,
    { expiresIn: env.childTokenTtl }
  );
}

function verifyChildToken(token) {
  return jwt.verify(token, env.childTokenSecret);
}

module.exports = { signUserToken, verifyUserToken, signChildToken, verifyChildToken };
