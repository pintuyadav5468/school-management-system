const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  employeeId: { type: String, required: true, unique: true },
  subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
  classes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Class' }],
  qualification: { type: String, default: '' },
  experience: { type: Number, default: 0 },
  salary: { type: Number, default: 0 },
  joiningDate: { type: Date, default: Date.now },
  specialization: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Teacher', teacherSchema);
