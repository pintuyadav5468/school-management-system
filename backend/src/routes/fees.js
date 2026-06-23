const router = require('express').Router();
const Fee = require('../models/Fee');
const Student = require('../models/Student');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

const generateReceipt = () => 'RCPT-' + Date.now() + '-' + Math.floor(Math.random() * 1000);

router.get('/', authorize('admin'), async (req, res) => {
  const { status, feeType, academicYear } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (feeType) filter.feeType = feeType;
  if (academicYear) filter.academicYear = academicYear;

  const fees = await Fee.find(filter)
    .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
    .sort({ dueDate: 1 });

  const summary = {
    total: fees.reduce((s, f) => s + f.amount, 0),
    collected: fees.filter(f => f.status === 'paid').reduce((s, f) => s + f.paidAmount, 0),
    pending: fees.filter(f => f.status === 'pending').reduce((s, f) => s + f.amount, 0),
    overdue: fees.filter(f => f.status === 'overdue').length,
  };

  res.json({ fees, summary });
});

router.get('/student/:studentId', async (req, res) => {
  if (req.user.role === 'student') {
    const myProfile = await Student.findOne({ user: req.user._id });
    if (!myProfile || myProfile._id.toString() !== req.params.studentId)
      return res.status(403).json({ message: 'Access denied' });
  }

  const fees = await Fee.find({ student: req.params.studentId }).sort({ dueDate: 1 });
  res.json(fees);
});

router.post('/', authorize('admin'), async (req, res) => {
  const fee = await Fee.create({ ...req.body });
  res.status(201).json(fee);
});

router.put('/:id/pay', authorize('admin'), async (req, res) => {
  const { paidAmount, remarks } = req.body;
  const fee = await Fee.findById(req.params.id);
  if (!fee) return res.status(404).json({ message: 'Fee record not found' });

  fee.paidAmount = (fee.paidAmount || 0) + paidAmount;
  fee.paidDate = new Date();
  fee.collectedBy = req.user._id;
  fee.remarks = remarks || '';
  fee.receiptNumber = fee.receiptNumber || generateReceipt();
  fee.status = fee.paidAmount >= fee.amount ? 'paid' : 'partial';
  await fee.save();

  res.json(fee);
});

router.put('/:id', authorize('admin'), async (req, res) => {
  const fee = await Fee.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!fee) return res.status(404).json({ message: 'Fee not found' });
  res.json(fee);
});

router.delete('/:id', authorize('admin'), async (req, res) => {
  await Fee.findByIdAndDelete(req.params.id);
  res.json({ message: 'Fee record deleted' });
});

module.exports = router;
