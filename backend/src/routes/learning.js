const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { authChild } = require('../middleware/auth');
const learning = require('../services/learning');

const router = express.Router();

// FR-006/007: World -> Subject -> Course -> Lesson tree with per-child unlock status.
router.get(
  '/worlds',
  authChild,
  asyncHandler(async (req, res) => {
    res.json({ worlds: learning.getWorldsTree(req.child.id) });
  })
);

router.get(
  '/lessons/:id',
  authChild,
  asyncHandler(async (req, res) => {
    res.json(learning.getLessonDetail(req.child.id, req.params.id));
  })
);

// UC-02: Bat dau mot bai hoc.
router.post(
  '/lessons/:id/attempts',
  authChild,
  asyncHandler(async (req, res) => {
    const { attempt, resumed } = learning.startLessonAttempt(req.child.id, req.params.id);
    res.status(resumed ? 200 : 201).json({ attemptId: attempt.id, resumed, status: attempt.status });
  })
);

module.exports = router;
