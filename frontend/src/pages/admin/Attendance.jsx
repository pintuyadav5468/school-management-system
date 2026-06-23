import { useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const STATUS_COLORS = {
  present: 'bg-green-100 text-green-800',
  absent: 'bg-red-100 text-red-800',
  late: 'bg-yellow-100 text-yellow-800',
  excused: 'bg-blue-100 text-blue-800',
}

export default function AdminAttendance() {
  const [classes, setClasses] = useState([])
  const [students, setStudents] = useState([])
  const [selectedClass, setSelectedClass] = useState('')
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [records, setRecords] = useState({})
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get('/classes').then(r => setClasses(r.data))
  }, [])

  useEffect(() => {
    if (!selectedClass) return
    setLoading(true)
    Promise.all([
      api.get(`/students?classId=${selectedClass}`),
      api.get(`/attendance?classId=${selectedClass}&date=${date}`),
    ]).then(([sRes, aRes]) => {
      const students = sRes.data.students || []
      setStudents(students)
      const existing = {}
      aRes.data.forEach(r => {
        existing[r.student._id] = r.status
      })
      const initial = {}
      students.forEach(s => {
        initial[s._id] = existing[s._id] || 'present'
      })
      setRecords(initial)
    }).finally(() => setLoading(false))
  }, [selectedClass, date])

  const handleSave = async () => {
    if (!selectedClass) return toast.error('Select a class first')
    setSaving(true)
    try {
      const recordsArr = Object.entries(records).map(([studentId, status]) => ({ studentId, status }))
      await api.post('/attendance/bulk', { classId: selectedClass, date, records: recordsArr })
      toast.success('Attendance saved')
    } catch {
      toast.error('Failed to save attendance')
    } finally {
      setSaving(false)
    }
  }

  const summary = Object.values(records).reduce((acc, s) => {
    acc[s] = (acc[s] || 0) + 1
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Attendance</h1>
        <p className="text-gray-500 text-sm">Mark daily attendance</p>
      </div>

      <div className="card">
        <div className="flex flex-wrap gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
            <select className="input w-48" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
              <option value="">Select class</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input type="date" className="input w-40" value={date} onChange={e => setDate(e.target.value)} max={format(new Date(), 'yyyy-MM-dd')} />
          </div>
        </div>

        {selectedClass && students.length > 0 && (
          <div className="flex gap-4 mb-4 text-sm">
            {['present', 'absent', 'late', 'excused'].map(s => (
              <span key={s} className={`px-2.5 py-0.5 rounded-full font-medium ${STATUS_COLORS[s]}`}>
                {s.charAt(0).toUpperCase() + s.slice(1)}: {summary[s] || 0}
              </span>
            ))}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
        ) : selectedClass && students.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Roll No</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Student</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {students.map(s => (
                    <tr key={s._id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 font-mono text-xs text-gray-600">{s.rollNumber}</td>
                      <td className="py-3 px-4 font-medium text-gray-900">{s.user?.name}</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          {['present', 'absent', 'late', 'excused'].map(status => (
                            <label key={status} className="flex items-center gap-1 cursor-pointer">
                              <input
                                type="radio"
                                name={`status-${s._id}`}
                                value={status}
                                checked={records[s._id] === status}
                                onChange={() => setRecords(r => ({ ...r, [s._id]: status }))}
                                className="w-3.5 h-3.5"
                              />
                              <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[status]}`}>
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                              </span>
                            </label>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex justify-end">
              <button onClick={handleSave} disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : 'Save Attendance'}
              </button>
            </div>
          </>
        ) : selectedClass ? (
          <p className="text-gray-400 text-sm py-8 text-center">No students in this class</p>
        ) : (
          <p className="text-gray-400 text-sm py-8 text-center">Select a class to mark attendance</p>
        )}
      </div>
    </div>
  )
}
