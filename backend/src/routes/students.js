const router = require('express').Router();
const User = require('../models/User');
const Student = require('../models/Student');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', authorize('admin', 'teacher'), async (req, res) => {
  const { classId, search, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (classId) filter.class = classId;

  let query = Student.find(filter)
    .populate('user', 'name email phone isActive')
    .populate('class', 'name section grade')
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const [students, total] = await Promise.all([
    query,
    Student.countDocuments(filter),
  ]);

  let result = students;
  if (search) {
    const s = search.toLowerCase();
    result = students.filter(st =>
      st.user.name.toLowerCase().includes(s) ||
      st.rollNumber.toLowerCase().includes(s) ||
      st.user.email.toLowerCase().includes(s)
    );
  }

  res.json({ students: result, total, page: Number(page), pages: Math.ceil(total / limit) });
});

router.get('/:id', async (req, res) => {
  const student = await Student.findById(req.params.id)
    .populate('user', '-password')
    .populate('class', 'name section grade');
  if (!student) return res.status(404).json({ message: 'Student not found' });

  if (req.user.role === 'student') {
    const myProfile = await Student.findOne({ user: req.user._id });
    if (!myProfile || myProfile._id.toString() !== student._id.toString())
      return res.status(403).json({ message: 'Access denied' });
  }

  res.json(student);
});

router.post('/', authorize('admin'), async (req, res) => {
  const { name, email, password, rollNumber, classId, dateOfBirth, gender, parentName, parentPhone, parentEmail, bloodGroup } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ message: 'Email already exists' });

  const user = await User.create({ name, email, password: password || 'student123', role: 'student' });
  const student = await Student.create({
    user: user._id, rollNumber, class: classId, dateOfBirth, gender, parentName, parentPhone, parentEmail, bloodGroup,
  });

  res.status(201).json({ student: await student.populate([{ path: 'user', select: '-password' }, { path: 'class', select: 'name section grade' }]) });
});

router.put('/:id', authorize('admin'), async (req, res) => {
  const { name, email, phone, rollNumber, classId, dateOfBirth, gender, parentName, parentPhone, parentEmail, bloodGroup, isActive } = req.body;
  const student = await Student.findById(req.params.id);
  if (!student) return res.status(404).json({ message: 'Student not found' });

  await User.findByIdAndUpdate(student.user, { name, email, phone, isActive });
  await Student.findByIdAndUpdate(req.params.id, { rollNumber, class: classId, dateOfBirth, gender, parentName, parentPhone, parentEmail, bloodGroup });

  const updated = await Student.findById(req.params.id)
    .populate('user', '-password')
    .populate('class', 'name section grade');
  res.json(updated);
});

router.delete('/:id', authorize('admin'), async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) return res.status(404).json({ message: 'Student not found' });
  await User.findByIdAndDelete(student.user);
  await Student.findByIdAndDelete(req.params.id);
  res.json({ message: 'Student deleted' });
});

module.exports = router;
