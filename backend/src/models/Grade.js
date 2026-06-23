const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  examType: { type: String, enum: ['unit_test', 'midterm', 'final', 'assignment'], required: true },
  marksObtained: { type: Number, required: true },
  fullMarks: { type: Number, required: true },
  grade: { type: String },
  term: { type: String, enum: ['term1', 'term2', 'term3', 'annual'], required: true },
  academicYear: { type: String, required: true },
  remarks: { type: String, default: '' },
  gradedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

gradeSchema.pre('save', function (next) {
  const pct = (this.marksObtained / this.fullMarks) * 100;
  if (pct >= 90) this.grade = 'A+';
  else if (pct >= 80) this.grade = 'A';
  else if (pct >= 70) this.grade = 'B+';
  else if (pct >= 60) this.grade = 'B';
  else if (pct >= 50) this.grade = 'C+';
  else if (pct >= 40) this.grade = 'C';
  else this.grade = 'F';
  next();
});

module.exports = mongoose.model('Grade', gradeSchema);
