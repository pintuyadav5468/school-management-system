import { useEffect, useState } from 'react'
import { Plus, X } from 'lucide-react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

const GRADE_COLOR = { 'A+': 'badge-green', A: 'badge-green', 'B+': 'badge-blue', B: 'badge-blue', 'C+': 'badge-yellow', C: 'badge-yellow', F: 'badge-red' }

export default function TeacherGrades() {
  const [myClasses, setMyClasses] = useState([])
  const [grades, setGrades] = useState([])
  const [students, setStudents] = useState([])
  const [subjects, setSubjects] = useState([])
  const [selectedClass, setSelectedClass] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ studentId: '', subjectId: '', examType: 'midterm', term: 'term1', marksObtained: '', fullMarks: 100, academicYear: new Date().getFullYear().toString() })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/dashboard/teacher').then(r => setMyClasses(r.data.classes || []))
  }, [])

  useEffect(() => {
    if (!selectedClass) return
    setLoading(true)
    Promise.all([
      api.get(`/grades?classId=${selectedClass}`),
      api.get(`/students?classId=${selectedClass}`),
      api.get(`/subjects?classId=${selectedClass}`),
    ]).then(([gRes, sRes, subRes]) => {
      setGrades(gRes.data)
      setStudents(sRes.data.students || [])
      setSubjects(subRes.data)
    }).finally(() => setLoading(false))
  }, [selectedClass])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      await api.post('/grades', { student: form.studentId, subject: form.subjectId, class: selectedClass, examType: form.examType, term: form.term, academicYear: form.academicYear, marksObtained: Number(form.marksObtained), fullMarks: Number(form.fullMarks) })
      toast.success('Grade saved')
      setShowModal(false)
      const res = await api.get(`/grades?classId=${selectedClass}`)
      setGrades(res.data)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Grades</h1>
        {selectedClass && (
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Add Grade
          </button>
        )}
      </div>

      <div className="card">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Select Class</label>
          <select className="input w-48" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
            <option value="">Select class</option>
            {myClasses.map(c => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
        ) : selectedClass ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  {['Student', 'Subject', 'Exam', 'Marks', 'Grade', 'Term'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-gray-500 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {grades.map(g => (
                  <tr key={g._id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">{g.student?.user?.name}</td>
                    <td className="py-3 px-4 text-gray-600">{g.subject?.name}</td>
                    <td className="py-3 px-4 text-gray-600 capitalize">{g.examType?.replace('_', ' ')}</td>
                    <td className="py-3 px-4">{g.marksObtained}/{g.fullMarks}</td>
                    <td className="py-3 px-4"><span className={GRADE_COLOR[g.grade] || 'badge-yellow'}>{g.grade}</span></td>
                    <td className="py-3 px-4 text-gray-600 capitalize">{g.term}</td>
                  </tr>
                ))}
                {grades.length === 0 && (
                  <tr><td colSpan={6} className="py-12 text-center text-gray-400">No grades yet for this class</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-400 text-sm py-8 text-center">Select a class to view grades</p>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-lg font-semibold">Add Grade</h2>
              <button onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Student</label>
                <select className="input" value={form.studentId} onChange={e => set('studentId', e.target.value)} required>
                  <option value="">Select student</option>
                  {students.map(s => <option key={s._id} value={s._id}>{s.user?.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                <select className="input" value={form.subjectId} onChange={e => set('subjectId', e.target.value)} required>
                  <option value="">Select subject</option>
                  {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Exam Type</label>
                  <select className="input" value={form.examType} onChange={e => set('examType', e.target.value)}>
                    <option value="unit_test">Unit Test</option>
                    <option value="midterm">Midterm</option>
                    <option value="final">Final</option>
                    <option value="assignment">Assignment</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Term</label>
                  <select className="input" value={form.term} onChange={e => set('term', e.target.value)}>
                    <option value="term1">Term 1</option>
                    <option value="term2">Term 2</option>
                    <option value="term3">Term 3</option>
                    <option value="annual">Annual</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Marks Obtained</label>
                  <input type="number" min="0" className="input" value={form.marksObtained} onChange={e => set('marksObtained', e.target.value)} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Marks</label>
                  <input type="number" min="1" className="input" value={form.fullMarks} onChange={e => set('fullMarks', e.target.value)} required />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
