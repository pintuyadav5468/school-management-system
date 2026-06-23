import { useEffect, useState } from 'react'
import { ClipboardList, BarChart2, DollarSign } from 'lucide-react'
import api from '../../api/axios'

export default function StudentDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/student').then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>

  const { student, attendanceSummary, pendingFees, recentGrades } = data || {}

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
        <p className="text-gray-500 text-sm">
          {student?.class?.name} — Section {student?.class?.section} | Roll No: {student?.rollNumber}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center">
            <ClipboardList size={22} className="text-white" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{attendanceSummary?.percentage}%</p>
            <p className="text-sm text-gray-500">Attendance (this month)</p>
            <p className="text-xs text-gray-400">{attendanceSummary?.present}/{attendanceSummary?.total} days</p>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center">
            <BarChart2 size={22} className="text-white" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{recentGrades?.length || 0}</p>
            <p className="text-sm text-gray-500">Recent Results</p>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${pendingFees > 0 ? 'bg-red-500' : 'bg-gray-400'}`}>
            <DollarSign size={22} className="text-white" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">Rs {(pendingFees || 0).toLocaleString()}</p>
            <p className="text-sm text-gray-500">Pending Fees</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Grades</h2>
        {recentGrades?.length > 0 ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                {['Subject', 'Exam', 'Marks', 'Grade'].map(h => (
                  <th key={h} className="text-left py-2 px-3 text-gray-500 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentGrades.map(g => (
                <tr key={g._id}>
                  <td className="py-2 px-3 text-gray-900">{g.subject?.name}</td>
                  <td className="py-2 px-3 text-gray-600 capitalize">{g.examType?.replace('_', ' ')}</td>
                  <td className="py-2 px-3 text-gray-900">{g.marksObtained}/{g.fullMarks}</td>
                  <td className="py-2 px-3"><span className="badge-blue">{g.grade}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-400 text-sm">No grades recorded yet</p>
        )}
      </div>
    </div>
  )
}
