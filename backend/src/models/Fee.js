const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  feeType: { type: String, enum: ['tuition', 'transport', 'library', 'lab', 'exam', 'other'], required: true },
  amount: { type: Number, required: true },
  dueDate: { type: Date, required: true },
  paidDate: { type: Date },
  status: { type: String, enum: ['pending', 'paid', 'overdue', 'partial'], default: 'pending' },
  paidAmount: { type: Number, default: 0 },
  academicYear: { type: String, required: true },
  term: { type: String, enum: ['term1', 'term2', 'term3', 'annual'], required: true },
  receiptNumber: { type: String, unique: true, sparse: true },
  collectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  remarks: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Fee', feeSchema);
