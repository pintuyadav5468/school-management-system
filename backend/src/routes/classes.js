const router = require('express').Router();
const Class = require('../models/Class');
const Student = require('../models/Student');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', async (req, res) => {
  const classes = await Class.find()
    .populate('classTeacher', 'user')
    .populate('subjects', 'name code');
  res.json(classes);
});

router.get('/:id', async (req, res) => {
  const cls = await Class.findById(req.params.id)
    .populate({ path: 'classTeacher', populate: { path: 'user', select: 'name email' } })
    .populate('subjects', 'name code');
  if (!cls) return res.status(404).json({ message: 'Class not found' });

  const studentCount = await Student.countDocuments({ class: req.params.id });
  res.json({ ...cls.toObject(), studentCount });
});

router.post('/', authorize('admin'), async (req, res) => {
  const { name, section, grade, classTeacher, room, capacity } = req.body;
  const cls = await Class.create({ name, section, grade, classTeacher, room, capacity });
  res.status(201).json(cls);
});

router.put('/:id', authorize('admin'), async (req, res) => {
  const { name, section, grade, classTeacher, subjects, room, capacity } = req.body;
  const cls = await Class.findByIdAndUpdate(
    req.params.id,
    { name, section, grade, classTeacher, subjects, room, capacity },
    { new: true, runValidators: true }
  );
  if (!cls) return res.status(404).json({ message: 'Class not found' });
  res.json(cls);
});

router.delete('/:id', authorize('admin'), async (req, res) => {
  const count = await Student.countDocuments({ class: req.params.id });
  if (count > 0) return res.status(400).json({ message: `Cannot delete class with ${count} students` });
  await Class.findByIdAndDelete(req.params.id);
  res.json({ message: 'Class deleted' });
});

module.exports = router;
