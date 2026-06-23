import { useEffect, useState } from 'react'
import { Plus, X } from 'lucide-react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

const GRADE_COLOR = { 'A+': 'badge-green', A: 'badge-green', 'B+': 'badge-blue', B: 'badge-blue', 'C+': 'badge-yellow', C: 'badge-yellow', F: 'badge-red' }

function GradeModal({ classes, onClose, onSave }) {
  const [form, setForm] = useState({ classId: '', subjectId: '', studentId: '', examType: 'midterm', term: 'term1', academicYear: new Date().getFullYear().toString(), marksObtained: '', fullMarks: 100 })
  const [students, setStudents] = useState([])
  const [subjects, setSubjects] = useState([])

  useEffect(() => {
    if (form.classId) {
      api.get(`/students?classId=${form.classId}`).then(r => setStudents(r.data.students || []))
      api.get(`/subjects?classId=${form.classId}`).then(r => setSubjects(r.data))
    }
  }, [form.classId])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      await api.post('/grades', { student: form.studentId, subject: form.subjectId, class: form.classId, examType: form.examType, term: form.term, academicYear: form.academicYear, marksObtained: Number(form.marksObtained), fullMarks: Number(form.fullMarks) })
      toast.success('Grade saved')
      onSave()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving grade')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">Add Grade</h2>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
            <select className="input" value={form.classId} onChange={e => set('classId', e.target.value)} required>
              <option value="">Select class</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Student</label>
            <select className="input" value={form.studentId} onChange={e => set('studentId', e.target.value)} required disabled={!form.classId}>
              <option value="">Select student</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.user?.name} ({s.rollNumber})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <select className="input" value={form.subjectId} onChange={e => set('subjectId', e.target.value)} required disabled={!form.classId}>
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
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Save Grade</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminGrades() {
  const [grades, setGrades] = useState([])
  const [classes, setClasses] = useState([])
  const [filters, setFilters] = useState({ classId: '', examType: '', term: '' })
  const [loading, setLoading] = useState(false)
  const [modal, setModal] = useState(false)

  useEffect(() => {
    api.get('/classes').then(r => setClasses(r.data))
  }, [])

  const fetchGrades = async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filters.classId) params.set('classId', filters.classId)
    if (filters.examType) params.set('examType', filters.examType)
    if (filters.term) params.set('term', filters.term)
    const res = await api.get(`/grades?${params}`)
    setGrades(res.data)
    setLoading(false)
  }

  useEffect(() => { fetchGrades() }, [filters])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Grades</h1>
          <p className="text-gray-500 text-sm">{grades.length} records</p>
        </div>
        <button onClick={() => setModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Grade
        </button>
      </div>

      <div className="card">
        <div className="flex flex-wrap gap-3 mb-4">
          <select className="input w-44" value={filters.classId} onChange={e => setFilters(f => ({ ...f, classId: e.target.value }))}>
            <option value="">All Classes</option>
            {classes.map(c => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
          </select>
          <select className="input w-40" value={filters.examType} onChange={e => setFilters(f => ({ ...f, examType: e.target.value }))}>
            <option value="">All Types</option>
            <option value="unit_test">Unit Test</option>
            <option value="midterm">Midterm</option>
            <option value="final">Final</option>
            <option value="assignment">Assignment</option>
          </select>
          <select className="input w-36" value={filters.term} onChange={e => setFilters(f => ({ ...f, term: e.target.value }))}>
            <option value="">All Terms</option>
            <option value="term1">Term 1</option>
            <option value="term2">Term 2</option>
            <option value="term3">Term 3</option>
            <option value="annual">Annual</option>
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  {['Student', 'Subject', 'Class', 'Exam', 'Marks', 'Grade', 'Term'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-gray-500 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {grades.map(g => (
                  <tr key={g._id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">{g.student?.user?.name}</td>
                    <td className="py-3 px-4 text-gray-600">{g.subject?.name}</td>
                    <td className="py-3 px-4 text-gray-600">{g.class?.name} - {g.class?.section}</td>
                    <td className="py-3 px-4 text-gray-600 capitalize">{g.examType?.replace('_', ' ')}</td>
                    <td className="py-3 px-4 text-gray-900">{g.marksObtained}/{g.fullMarks}</td>
                    <td className="py-3 px-4">
                      <span className={GRADE_COLOR[g.grade] || 'badge-yellow'}>{g.grade}</span>
                    </td>
                    <td className="py-3 px-4 text-gray-600 capitalize">{g.term}</td>
                  </tr>
                ))}
                {grades.length === 0 && (
                  <tr><td colSpan={7} className="py-12 text-center text-gray-400">No grades found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <GradeModal
          classes={classes}
          onClose={() => setModal(false)}
          onSave={() => { setModal(false); fetchGrades() }}
        />
      )}
    </div>
  )
}
