const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { authUser, requireRole } = require('../middleware/auth');
const admin = require('../services/admin');

const router = express.Router();
const editors = requireRole('ADMIN', 'CONTENT_EDITOR');
const adminsOnly = requireRole('ADMIN');

router.use(authUser);

// ----- Dashboard (FR-049) -----
router.get('/dashboard', editors, asyncHandler(async (req, res) => res.json(admin.getDashboardStats())));

// ----- World -----
router.get('/worlds', editors, asyncHandler(async (req, res) => res.json({ worlds: admin.listWorlds() })));
router.post('/worlds', editors, asyncHandler(async (req, res) => res.status(201).json({ world: admin.createWorld(req.user.id, req.body) })));
router.put('/worlds/:id', editors, asyncHandler(async (req, res) => res.json({ world: admin.updateWorld(req.user.id, req.params.id, req.body) })));

// ----- Subject -----
router.get('/subjects', editors, asyncHandler(async (req, res) => res.json({ subjects: admin.listSubjects(req.query.worldId) })));
router.post('/subjects', editors, asyncHandler(async (req, res) => res.status(201).json({ subject: admin.createSubject(req.user.id, req.body) })));
router.put('/subjects/:id', editors, asyncHandler(async (req, res) => res.json({ subject: admin.updateSubject(req.user.id, req.params.id, req.body) })));

// ----- Course -----
router.get('/courses', editors, asyncHandler(async (req, res) => res.json({ courses: admin.listCourses(req.query.subjectId) })));
router.post('/courses', editors, asyncHandler(async (req, res) => res.status(201).json({ course: admin.createCourse(req.user.id, req.body) })));
router.put('/courses/:id', editors, asyncHandler(async (req, res) => res.json({ course: admin.updateCourse(req.user.id, req.params.id, req.body) })));

// ----- Lesson -----
router.get('/lessons', editors, asyncHandler(async (req, res) => res.json({ lessons: admin.listLessons(req.query.courseId) })));
router.post('/lessons', editors, asyncHandler(async (req, res) => res.status(201).json({ lesson: admin.createLesson(req.user.id, req.body) })));
router.put('/lessons/:id', editors, asyncHandler(async (req, res) => res.json({ lesson: admin.updateLesson(req.user.id, req.params.id, req.body) })));
router.post(
  '/lessons/:id/prerequisites',
  editors,
  asyncHandler(async (req, res) =>
    res.status(201).json({
      prerequisite: admin.addLessonPrerequisite(req.user.id, req.params.id, req.body.prerequisiteLessonId, req.body.minScore),
    })
  )
);
router.get('/lessons/:id/validate', editors, asyncHandler(async (req, res) => res.json({ errors: admin.validateLessonForPublish(req.params.id) })));
router.post('/lessons/:id/publish', adminsOnly, asyncHandler(async (req, res) => res.json({ lesson: admin.publishLesson(req.user.id, req.params.id) })));
router.post('/lessons/:id/unpublish', adminsOnly, asyncHandler(async (req, res) => res.json({ lesson: admin.unpublishLesson(req.user.id, req.params.id) })));
router.delete('/lessons/:id', adminsOnly, asyncHandler(async (req, res) => res.json(admin.deleteLesson(req.user.id, req.params.id))));

// ----- Exercise -----
router.get('/exercises', editors, asyncHandler(async (req, res) => res.json({ exercises: admin.listExercises(req.query.lessonId) })));
router.post('/exercises', editors, asyncHandler(async (req, res) => res.status(201).json({ exercise: admin.createExercise(req.user.id, req.body) })));
router.put('/exercises/:id', editors, asyncHandler(async (req, res) => res.json({ exercise: admin.updateExercise(req.user.id, req.params.id, req.body) })));

// ----- Question (FR-046) -----
router.get(
  '/questions',
  editors,
  asyncHandler(async (req, res) =>
    res.json({ questions: admin.listQuestions({ exerciseId: req.query.exerciseId, status: req.query.status, type: req.query.type }) })
  )
);
router.post('/questions', editors, asyncHandler(async (req, res) => res.status(201).json({ question: admin.createQuestion(req.user.id, req.body) })));
router.put('/questions/:id', editors, asyncHandler(async (req, res) => res.json({ question: admin.updateQuestion(req.user.id, req.params.id, req.body) })));
router.post('/questions/:id/publish', adminsOnly, asyncHandler(async (req, res) => res.json({ question: admin.publishQuestion(req.user.id, req.params.id) })));
router.delete('/questions/:id', adminsOnly, asyncHandler(async (req, res) => res.json(admin.deleteQuestion(req.user.id, req.params.id))));

// ----- Skill -----
router.get('/skills', editors, asyncHandler(async (req, res) => res.json({ skills: admin.listSkills() })));
router.post('/skills', editors, asyncHandler(async (req, res) => res.status(201).json({ skill: admin.createSkill(req.user.id, req.body) })));

// ----- Achievement -----
router.get('/achievements', editors, asyncHandler(async (req, res) => res.json({ achievements: admin.listAchievements() })));
router.post('/achievements', adminsOnly, asyncHandler(async (req, res) => res.status(201).json({ achievement: admin.createAchievement(req.user.id, req.body) })));

// ----- Assessment Test (IQ) -----
router.get('/assessment-tests', editors, asyncHandler(async (req, res) => res.json({ assessmentTests: admin.listAssessmentTests() })));
router.post('/assessment-tests', editors, asyncHandler(async (req, res) => res.status(201).json({ assessmentTest: admin.createAssessmentTest(req.user.id, req.body) })));
router.post(
  '/assessment-tests/:id/questions',
  editors,
  asyncHandler(async (req, res) =>
    res
      .status(201)
      .json({ assessmentQuestion: admin.addAssessmentQuestion(req.user.id, req.params.id, req.body.questionId, req.body.orderNo, req.body.dimensionWeights) })
  )
);
router.post('/assessment-tests/:id/publish', adminsOnly, asyncHandler(async (req, res) => res.json({ assessmentTest: admin.publishAssessmentTest(req.user.id, req.params.id) })));

module.exports = router;
