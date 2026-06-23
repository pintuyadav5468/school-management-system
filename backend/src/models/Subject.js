const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true, uppercase: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
  fullMarks: { type: Number, default: 100 },
  passMarks: { type: Number, default: 40 },
  description: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Subject', subjectSchema);
