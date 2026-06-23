const router = require('express').Router();
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', authorize('admin'), async (req, res) => {
  const teachers = await Teacher.find()
    .populate('user', '-password')
    .populate('subjects', 'name code')
    .populate('classes', 'name section');
  res.json(teachers);
});

router.get('/:id', authorize('admin', 'teacher'), async (req, res) => {
  const teacher = await Teacher.findById(req.params.id)
    .populate('user', '-password')
    .populate('subjects', 'name code')
    .populate('classes', 'name section grade');
  if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
  res.json(teacher);
});

router.post('/', authorize('admin'), async (req, res) => {
  const { name, email, password, employeeId, qualification, experience, salary, specialization, joiningDate } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ message: 'Email already exists' });

  const user = await User.create({ name, email, password: password || 'teacher123', role: 'teacher' });
  const teacher = await Teacher.create({ user: user._id, employeeId, qualification, experience, salary, specialization, joiningDate });

  res.status(201).json(await teacher.populate('user', '-password'));
});

router.put('/:id', authorize('admin'), async (req, res) => {
  const { name, email, phone, isActive, employeeId, qualification, experience, salary, specialization, subjects, classes } = req.body;
  const teacher = await Teacher.findById(req.params.id);
  if (!teacher) return res.status(404).json({ message: 'Teacher not found' });

  await User.findByIdAndUpdate(teacher.user, { name, email, phone, isActive });
  await Teacher.findByIdAndUpdate(req.params.id, { employeeId, qualification, experience, salary, specialization, subjects, classes });

  const updated = await Teacher.findById(req.params.id)
    .populate('user', '-password')
    .populate('subjects', 'name code')
    .populate('classes', 'name section');
  res.json(updated);
});

router.delete('/:id', authorize('admin'), async (req, res) => {
  const teacher = await Teacher.findById(req.params.id);
  if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
  await User.findByIdAndDelete(teacher.user);
  await Teacher.findByIdAndDelete(req.params.id);
  res.json({ message: 'Teacher deleted' });
});

module.exports = router;
