const router = require('express').Router();
const Subject = require('../models/Subject');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', async (req, res) => {
  const { classId } = req.query;
  const filter = classId ? { class: classId } : {};
  const subjects = await Subject.find(filter)
    .populate({ path: 'teacher', populate: { path: 'user', select: 'name email' } })
    .populate('class', 'name section');
  res.json(subjects);
});

router.post('/', authorize('admin'), async (req, res) => {
  const { name, code, teacher, class: classId, fullMarks, passMarks, description } = req.body;
  const subject = await Subject.create({ name, code, teacher, class: classId, fullMarks, passMarks, description });
  res.status(201).json(subject);
});

router.put('/:id', authorize('admin'), async (req, res) => {
  const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!subject) return res.status(404).json({ message: 'Subject not found' });
  res.json(subject);
});

router.delete('/:id', authorize('admin'), async (req, res) => {
  await Subject.findByIdAndDelete(req.params.id);
  res.json({ message: 'Subject deleted' });
});

module.exports = router;
