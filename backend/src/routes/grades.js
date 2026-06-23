const router = require('express').Router();
const Grade = require('../models/Grade');
const Student = require('../models/Student');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', authorize('admin', 'teacher'), async (req, res) => {
  const { classId, subjectId, examType, term, academicYear } = req.query;
  const filter = {};
  if (classId) filter.class = classId;
  if (subjectId) filter.subject = subjectId;
  if (examType) filter.examType = examType;
  if (term) filter.term = term;
  if (academicYear) filter.academicYear = academicYear;

  const grades = await Grade.find(filter)
    .populate({ path: 'student', populate: { path: 'user', select: 'name' } })
    .populate('subject', 'name code')
    .populate('class', 'name section');
  res.json(grades);
});

router.get('/student/:studentId', async (req, res) => {
  if (req.user.role === 'student') {
    const myProfile = await Student.findOne({ user: req.user._id });
    if (!myProfile || myProfile._id.toString() !== req.params.studentId)
      return res.status(403).json({ message: 'Access denied' });
  }

  const { term, academicYear } = req.query;
  const filter = { student: req.params.studentId };
  if (term) filter.term = term;
  if (academicYear) filter.academicYear = academicYear;

  const grades = await Grade.find(filter)
    .populate('subject', 'name code fullMarks passMarks')
    .sort({ createdAt: -1 });

  const bySubject = grades.reduce((acc, g) => {
    const key = g.subject._id.toString();
    if (!acc[key]) acc[key] = { subject: g.subject, grades: [] };
    acc[key].grades.push(g);
    return acc;
  }, {});

  res.json({ grades, bySubject: Object.values(bySubject) });
});

router.post('/', authorize('admin', 'teacher'), async (req, res) => {
  const grade = await Grade.create({ ...req.body, gradedBy: req.user._id });
  res.status(201).json(grade);
});

router.post('/bulk', authorize('admin', 'teacher'), async (req, res) => {
  const { grades } = req.body;
  const docs = grades.map(g => ({ ...g, gradedBy: req.user._id }));
  const result = await Grade.insertMany(docs, { ordered: false });
  res.status(201).json({ inserted: result.length });
});

router.put('/:id', authorize('admin', 'teacher'), async (req, res) => {
  const grade = await Grade.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!grade) return res.status(404).json({ message: 'Grade not found' });
  res.json(grade);
});

router.delete('/:id', authorize('admin'), async (req, res) => {
  await Grade.findByIdAndDelete(req.params.id);
  res.json({ message: 'Grade deleted' });
});

module.exports = router;
