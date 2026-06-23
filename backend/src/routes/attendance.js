const router = require('express').Router();
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', authorize('admin', 'teacher'), async (req, res) => {
  const { classId, date, studentId } = req.query;
  const filter = {};
  if (classId) filter.class = classId;
  if (date) {
    const d = new Date(date);
    filter.date = { $gte: new Date(d.setHours(0, 0, 0, 0)), $lt: new Date(d.setHours(23, 59, 59, 999)) };
  }
  if (studentId) filter.student = studentId;

  const records = await Attendance.find(filter)
    .populate({ path: 'student', populate: { path: 'user', select: 'name' } })
    .populate('class', 'name section')
    .sort({ date: -1 });
  res.json(records);
});

router.get('/student/:studentId', async (req, res) => {
  if (req.user.role === 'student') {
    const myProfile = await Student.findOne({ user: req.user._id });
    if (!myProfile || myProfile._id.toString() !== req.params.studentId)
      return res.status(403).json({ message: 'Access denied' });
  }

  const { month, year } = req.query;
  const filter = { student: req.params.studentId };
  if (month && year) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
    filter.date = { $gte: start, $lte: end };
  }

  const records = await Attendance.find(filter).sort({ date: -1 });
  const summary = {
    total: records.length,
    present: records.filter(r => r.status === 'present').length,
    absent: records.filter(r => r.status === 'absent').length,
    late: records.filter(r => r.status === 'late').length,
    excused: records.filter(r => r.status === 'excused').length,
  };
  summary.percentage = summary.total > 0 ? ((summary.present + summary.late) / summary.total * 100).toFixed(1) : 0;

  res.json({ records, summary });
});

router.post('/bulk', authorize('admin', 'teacher'), async (req, res) => {
  const { classId, date, records } = req.body;
  const ops = records.map(r => ({
    updateOne: {
      filter: { student: r.studentId, class: classId, date: new Date(date) },
      update: { status: r.status, markedBy: req.user._id, remarks: r.remarks || '' },
      upsert: true,
    },
  }));
  await Attendance.bulkWrite(ops);
  res.json({ message: `Attendance saved for ${records.length} students` });
});

router.put('/:id', authorize('admin', 'teacher'), async (req, res) => {
  const record = await Attendance.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!record) return res.status(404).json({ message: 'Record not found' });
  res.json(record);
});

module.exports = router;
