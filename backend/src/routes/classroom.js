const express = require('express');
const { z } = require('zod');
const asyncHandler = require('../utils/asyncHandler');
const { authUser, authChild, requireRole } = require('../middleware/auth');
const classroom = require('../services/classroom');

const router = express.Router();

// ============================= TEACHER SIDE =============================
// "Thầy giáo có chức năng up đề, và giao bài tập cho học sinh, có mở lớp cho
// học sinh tham gia và làm bài tập" — every route below requires role TEACHER.

const createClassSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
  grade: z.number().int().min(0).max(12).optional(),
});

router.post(
  '/teacher/classes',
  authUser,
  requireRole('TEACHER'),
  asyncHandler(async (req, res) => {
    const d = createClassSchema.parse(req.body);
    res.status(201).json({ class: classroom.createClass(req.user.id, d) });
  })
);

router.get(
  '/teacher/classes',
  authUser,
  requireRole('TEACHER'),
  asyncHandler(async (req, res) => {
    res.json({ classes: classroom.listClassesForTeacher(req.user.id) });
  })
);

router.get(
  '/teacher/classes/:classId/members',
  authUser,
  requireRole('TEACHER'),
  asyncHandler(async (req, res) => {
    res.json({ members: classroom.listClassMembers(req.user.id, req.params.classId) });
  })
);

router.get(
  '/teacher/classes/:classId/assignments',
  authUser,
  requireRole('TEACHER'),
  asyncHandler(async (req, res) => {
    res.json({ assignments: classroom.listAssignmentsForClass(req.user.id, req.params.classId) });
  })
);

// ---------- "Đề" (standalone exercises authored by the teacher) ----------

const createExerciseSchema = z.object({
  title: z.string().min(1).max(200),
  mode: z.enum(['PRACTICE', 'TEST']).optional(),
  timeLimitSec: z.number().int().positive().optional(),
});

router.post(
  '/teacher/exercises',
  authUser,
  requireRole('TEACHER'),
  asyncHandler(async (req, res) => {
    const d = createExerciseSchema.parse(req.body);
    res.status(201).json({ exercise: classroom.createStandaloneExercise(req.user.id, d) });
  })
);

router.get(
  '/teacher/exercises',
  authUser,
  requireRole('TEACHER'),
  asyncHandler(async (req, res) => {
    res.json({ exercises: classroom.listExercisesForTeacher(req.user.id) });
  })
);

router.get(
  '/teacher/exercises/:exerciseId/questions',
  authUser,
  requireRole('TEACHER'),
  asyncHandler(async (req, res) => {
    res.json({ questions: classroom.listQuestionsForExercise(req.user.id, req.params.exerciseId) });
  })
);

const addQuestionSchema = z.object({
  type: z.enum(['MULTIPLE_CHOICE', 'FILL_BLANK', 'MATCHING', 'ORDERING', 'IMAGE_CHOICE', 'AUDIO_CHOICE', 'WORD_SCRAMBLE']),
  prompt: z.string().min(1),
  content: z.any(),
  answer: z.any(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).optional(),
  hintText: z.string().optional(),
  maxScore: z.number().positive().optional(),
  orderNo: z.number().int().optional(),
});

router.post(
  '/teacher/exercises/:exerciseId/questions',
  authUser,
  requireRole('TEACHER'),
  asyncHandler(async (req, res) => {
    const d = addQuestionSchema.parse(req.body);
    res.status(201).json({ question: classroom.addQuestionToExercise(req.user.id, req.params.exerciseId, d) });
  })
);

router.delete(
  '/teacher/exercises/:exerciseId/questions/:questionId',
  authUser,
  requireRole('TEACHER'),
  asyncHandler(async (req, res) => {
    res.json(classroom.deleteQuestion(req.user.id, req.params.exerciseId, req.params.questionId));
  })
);

// ---------- Assignments (giao bài tập) ----------

const createAssignmentSchema = z.object({
  classId: z.string().min(1),
  exerciseId: z.string().min(1),
  title: z.string().min(1).max(200),
  instructions: z.string().max(2000).optional(),
  dueAt: z.string().optional(),
});

router.post(
  '/teacher/assignments',
  authUser,
  requireRole('TEACHER'),
  asyncHandler(async (req, res) => {
    const d = createAssignmentSchema.parse(req.body);
    res.status(201).json({ assignment: classroom.createAssignment(req.user.id, d) });
  })
);

router.get(
  '/teacher/assignments/:assignmentId/roster',
  authUser,
  requireRole('TEACHER'),
  asyncHandler(async (req, res) => {
    res.json(classroom.getAssignmentRoster(req.user.id, req.params.assignmentId));
  })
);

// ============================= STUDENT SIDE =============================
// Uses the child-context token (authChild), exactly like the curriculum
// Learning Map routes - a Student's own child_profile is what's scoped here.

const joinClassSchema = z.object({ joinCode: z.string().min(4).max(12) });

router.post(
  '/student/classes/join',
  authChild,
  asyncHandler(async (req, res) => {
    const d = joinClassSchema.parse(req.body);
    res.json({ class: classroom.joinClass(req.child.id, d.joinCode) });
  })
);

router.get(
  '/student/classes',
  authChild,
  asyncHandler(async (req, res) => {
    res.json({ classes: classroom.listClassesForChild(req.child.id) });
  })
);

router.get(
  '/student/assignments',
  authChild,
  asyncHandler(async (req, res) => {
    res.json({ assignments: classroom.listAssignmentsForChild(req.child.id) });
  })
);

router.post(
  '/student/assignments/:assignmentId/start',
  authChild,
  asyncHandler(async (req, res) => {
    res.json(classroom.startAssignmentAttempt(req.child.id, req.params.assignmentId));
  })
);

module.exports = router;
