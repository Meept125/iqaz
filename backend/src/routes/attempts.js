const express = require('express');
const { z } = require('zod');
const asyncHandler = require('../utils/asyncHandler');
const { authChild } = require('../middleware/auth');
const learning = require('../services/learning');

const router = express.Router();

// UC-03 step: Question Engine tai cau hoi tiep theo trong attempt.
router.get(
  '/:id/next-question',
  authChild,
  asyncHandler(async (req, res) => {
    res.json(learning.getNextQuestion(req.child.id, req.params.id));
  })
);

const answerSchema = z.object({
  answer: z.any().optional(),
  timeMs: z.number().int().nonnegative().optional(),
  hintsUsed: z.number().int().nonnegative().optional(),
  requestHint: z.boolean().optional(),
});

// PUT .../answers/:questionId - idempotent save (UC-03). requestHint=true returns the hint text only.
router.put(
  '/:id/answers/:questionId',
  authChild,
  asyncHandler(async (req, res) => {
    const body = answerSchema.parse(req.body);
    const result = learning.saveAnswer(req.child.id, req.params.id, req.params.questionId, body);
    res.json(result);
  })
);

// UC-04: Nop bai va nhan ket qua. Idempotent - safe to call again after a network drop (TC-009).
router.post(
  '/:id/submit',
  authChild,
  asyncHandler(async (req, res) => {
    res.json(learning.submitAttempt(req.child.id, req.params.id));
  })
);

router.get(
  '/:id/result',
  authChild,
  asyncHandler(async (req, res) => {
    res.json(learning.getAttemptResult(req.child.id, req.params.id));
  })
);

module.exports = router;
