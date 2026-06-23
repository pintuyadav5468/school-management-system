const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Student = require('./models/Student');
const Teacher = require('./models/Teacher');
const Class = require('./models/Class');
const Subject = require('./models/Subject');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await Promise.all([User, Student, Teacher, Class, Subject].map(M => M.deleteMany({})));
  console.log('Cleared existing data');

  // Admin
  await User.create({ name: 'Admin User', email: 'admin@school.edu', password: 'admin123', role: 'admin' });

  // Teachers
  const t1User = await User.create({ name: 'Ramesh Sharma', email: 'teacher@school.edu', password: 'teacher123', role: 'teacher' });
  const t2User = await User.create({ name: 'Sita Devi', email: 'sita@school.edu', password: 'teacher123', role: 'teacher' });

  const [t1, t2] = await Promise.all([
    Teacher.create({ user: t1User._id, employeeId: 'EMP001', qualification: 'M.Ed', experience: 5, specialization: 'Mathematics' }),
    Teacher.create({ user: t2User._id, employeeId: 'EMP002', qualification: 'B.Ed', experience: 3, specialization: 'Science' }),
  ]);

  // Classes
  const [cls1, cls2] = await Promise.all([
    Class.create({ name: 'Grade 10', section: 'A', grade: 10, classTeacher: t1._id, room: '101', capacity: 35 }),
    Class.create({ name: 'Grade 9', section: 'B', grade: 9, classTeacher: t2._id, room: '102', capacity: 30 }),
  ]);

  // Subjects
  await Promise.all([
    Subject.create({ name: 'Mathematics', code: 'MATH10', teacher: t1._id, class: cls1._id, fullMarks: 100, passMarks: 40 }),
    Subject.create({ name: 'Science', code: 'SCI10', teacher: t2._id, class: cls1._id, fullMarks: 100, passMarks: 40 }),
    Subject.create({ name: 'English', code: 'ENG10', class: cls1._id, fullMarks: 100, passMarks: 40 }),
    Subject.create({ name: 'Mathematics', code: 'MATH9', teacher: t1._id, class: cls2._id, fullMarks: 100, passMarks: 40 }),
  ]);

  // Students
  const s1User = await User.create({ name: 'Arjun Thapa', email: 'student@school.edu', password: 'student123', role: 'student' });
  const s2User = await User.create({ name: 'Priya Gurung', email: 'priya@school.edu', password: 'student123', role: 'student' });

  await Promise.all([
    Student.create({ user: s1User._id, rollNumber: 'STU001', class: cls1._id, gender: 'male', parentName: 'Ram Thapa', parentPhone: '9800000001', bloodGroup: 'A+' }),
    Student.create({ user: s2User._id, rollNumber: 'STU002', class: cls1._id, gender: 'female', parentName: 'Hari Gurung', parentPhone: '9800000002', bloodGroup: 'B+' }),
  ]);

  console.log('\n✅ Seed complete!\n');
  console.log('Admin:   admin@school.edu / admin123');
  console.log('Teacher: teacher@school.edu / teacher123');
  console.log('Student: student@school.edu / student123');
  await mongoose.disconnect();
}

seed().catch(err => { console.error(err); process.exit(1); });
