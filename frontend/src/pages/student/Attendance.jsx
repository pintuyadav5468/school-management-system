import { useEffect, useState } from 'react'
import api from '../../api/axios'
import { format } from 'date-fns'

const STATUS_BADGE = { present: 'badge-green', absent: 'badge-red', late: 'badge-yellow', excused: 'badge-blue' }

export default function StudentAttendance() {
  const [data, setData] = useState({ records: [], summary: {} })
  const [studentId, setStudentId] = useState(null)
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/auth/me').then(r => {
      if (r.data.profile?._id) setStudentId(r.data.profile._id)
    })
  }, [])

  useEffect(() => {
    if (!studentId) return
    setLoading(true)
    api.get(`/attendance/student/${studentId}?month=${month}&year=${year}`)
      .then(r => setData(r.data))
      .finally(() => setLoading(false))
  }, [studentId, month, year])

  const { records, summary } = data

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Attendance</h1>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Present', value: summary.present || 0, color: 'text-green-600' },
          { label: 'Absent', value: summary.absent || 0, color: 'text-red-600' },
          { label: 'Late', value: summary.late || 0, color: 'text-yellow-600' },
          { label: 'Percentage', value: `${summary.percentage || 0}%`, color: 'text-blue-600' },
        ].map(s => (
          <div key={s.label} className="card text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-sm text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex gap-3 mb-4">
          <select className="input w-32" value={month} onChange={e => setMonth(e.target.value)}>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>{format(new Date(2024, i), 'MMMM')}</option>
            ))}
          </select>
          <select className="input w-24" value={year} onChange={e => setYear(e.target.value)}>
            {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Date</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Status</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {records.map(r => (
                  <tr key={r._id}>
                    <td className="py-3 px-4 text-gray-900">{format(new Date(r.date), 'MMM d, yyyy — EEEE')}</td>
                    <td className="py-3 px-4">
                      <span className={STATUS_BADGE[r.status]}>{r.status.charAt(0).toUpperCase() + r.status.slice(1)}</span>
                    </td>
                    <td className="py-3 px-4 text-gray-500">{r.remarks || '—'}</td>
                  </tr>
                ))}
                {records.length === 0 && (
                  <tr><td colSpan={3} className="py-12 text-center text-gray-400">No attendance records for this month</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
