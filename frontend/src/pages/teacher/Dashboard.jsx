import { useEffect, useState } from 'react'
import { Users, School, ClipboardCheck } from 'lucide-react'
import api from '../../api/axios'

export default function TeacherDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/teacher').then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Teacher Dashboard</h1>
        <p className="text-gray-500 text-sm">Your classes and students overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: School, label: 'My Classes', value: data?.classes?.length || 0, color: 'bg-blue-500' },
          { icon: Users, label: 'My Students', value: data?.totalStudents || 0, color: 'bg-purple-500' },
          { icon: ClipboardCheck, label: "Today's Attendance", value: data?.todayAttendance || 0, color: 'bg-green-500' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
              <Icon size={22} className="text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">My Classes</h2>
        {data?.classes?.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.classes.map(c => (
              <div key={c._id} className="border border-gray-200 rounded-lg p-4">
                <p className="font-medium text-gray-900">{c.name} — {c.section}</p>
                <p className="text-sm text-gray-500 mt-1">Grade {c.grade} • Room {c.room || 'N/A'}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-sm">No classes assigned yet</p>
        )}
      </div>
    </div>
  )
}
