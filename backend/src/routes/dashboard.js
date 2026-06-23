const router = require('express').Router();
const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Class = require('../models/Class');
const Attendance = require('../models/Attendance');
const Fee = require('../models/Fee');
const Grade = require('../models/Grade');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/admin', authorize('admin'), async (req, res) => {
  const [totalStudents, totalTeachers, totalClasses, fees, recentAttendance] = await Promise.all([
    Student.countDocuments(),
    Teacher.countDocuments(),
    Class.countDocuments(),
    Fee.find({ academicYear: new Date().getFullYear().toString() }),
    Attendance.find({ date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }),
  ]);

  const feeCollected = fees.filter(f => f.status === 'paid').reduce((s, f) => s + f.paidAmount, 0);
  const feePending = fees.filter(f => ['pending', 'overdue', 'partial'].includes(f.status)).reduce((s, f) => s + (f.amount - f.paidAmount), 0);

  const attendanceByDay = {};
  recentAttendance.forEach(r => {
    const day = r.date.toISOString().split('T')[0];
    if (!attendanceByDay[day]) attendanceByDay[day] = { present: 0, absent: 0, total: 0 };
    attendanceByDay[day].total++;
    if (r.status === 'present' || r.status === 'late') attendanceByDay[day].present++;
    else attendanceByDay[day].absent++;
  });

  res.json({
    stats: { totalStudents, totalTeachers, totalClasses, feeCollected, feePending },
    attendanceTrend: Object.entries(attendanceByDay).map(([date, data]) => ({ date, ...data })),
  });
});

router.get('/teacher', authorize('admin', 'teacher'), async (req, res) => {
  const Teacher = require('../models/Teacher');
  const teacher = await Teacher.findOne({ user: req.user._id }).populate('classes');
  if (!teacher) return res.status(404).json({ message: 'Teacher profile not found' });

  const classIds = teacher.classes.map(c => c._id);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [todayAttendance, totalStudents] = await Promise.all([
    Attendance.countDocuments({ class: { $in: classIds }, date: { $gte: today } }),
    Student.countDocuments({ class: { $in: classIds } }),
  ]);

  res.json({ teacher, totalStudents, todayAttendance, classes: teacher.classes });
});

router.get('/student', authorize('student'), async (req, res) => {
  const student = await Student.findOne({ user: req.user._id }).populate('class');
  if (!student) return res.status(404).json({ message: 'Student profile not found' });

  const thisMonth = new Date();
  const [attendance, fees, grades] = await Promise.all([
    Attendance.find({ student: student._id, date: { $gte: new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1) } }),
    Fee.find({ student: student._id, status: { $in: ['pending', 'overdue'] } }),
    Grade.find({ student: student._id }).populate('subject', 'name code').sort({ createdAt: -1 }).limit(10),
  ]);

  const present = attendance.filter(a => a.status === 'present' || a.status === 'late').length;
  res.json({
    student,
    attendanceSummary: { total: attendance.length, present, percentage: attendance.length ? ((present / attendance.length) * 100).toFixed(1) : 0 },
    pendingFees: fees.reduce((s, f) => s + (f.amount - f.paidAmount), 0),
    recentGrades: grades,
  });
});

module.exports = router;
