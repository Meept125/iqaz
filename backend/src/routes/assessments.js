const express = require('express');
const { z } = require('zod');
const asyncHandler = require('../utils/asyncHandler');
const { authChild } = require('../middleware/auth');
const assessments = require('../services/assessments');

const router = express.Router();

// UC-07: Lam IQ Assessment.
router.get(
  '/assessments',
  authChild,
  asyncHandler(async (req, res) => {
    res.json({ assessments: assessments.listAssessmentsForChild(req.child.id) });
  })
);

router.post(
  '/assessments/:id/attempts',
  authChild,
  asyncHandler(async (req, res) => {
    const { attempt, resumed } = assessments.startAssessmentAttempt(req.child.id, req.params.id);
    res.status(resumed ? 200 : 201).json({ attemptId: attempt.id, resumed, status: attempt.status });
  })
);

router.get(
  '/assessment-attempts/:id/next-question',
  authChild,
  asyncHandler(async (req, res) => {
    res.json(assessments.getNextAssessmentQuestion(req.child.id, req.params.id));
  })
);

const answerSchema = z.object({ answer: z.any().optional() });

router.put(
  '/assessment-attempts/:id/answers/:questionId',
  authChild,
  asyncHandler(async (req, res) => {
    const body = answerSchema.parse(req.body);
    res.json(assessments.saveAssessmentAnswer(req.child.id, req.params.id, req.params.questionId, body.answer));
  })
);

router.post(
  '/assessment-attempts/:id/submit',
  authChild,
  asyncHandler(async (req, res) => {
    res.json(assessments.submitAssessmentAttempt(req.child.id, req.params.id));
  })
);

router.get(
  '/assessment-attempts/:id/result',
  authChild,
  asyncHandler(async (req, res) => {
    res.json(assessments.getAssessmentResult(req.child.id, req.params.id));
  })
);

module.exports = router;
