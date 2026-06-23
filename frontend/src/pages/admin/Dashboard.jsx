import { useEffect, useState } from 'react'
import { Users, GraduationCap, School, DollarSign, TrendingUp, TrendingDown } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import api from '../../api/axios'

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
        <p className="text-sm text-gray-500">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/admin')
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>

  const { stats = {}, attendanceTrend = [] } = data || {}

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm">Overview of your school</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Students" value={stats.totalStudents} color="bg-blue-500" />
        <StatCard icon={GraduationCap} label="Teachers" value={stats.totalTeachers} color="bg-purple-500" />
        <StatCard icon={School} label="Classes" value={stats.totalClasses} color="bg-green-500" />
        <StatCard
          icon={DollarSign}
          label="Fees Collected"
          value={`Rs ${(stats.feeCollected || 0).toLocaleString()}`}
          color="bg-orange-500"
          sub={`Rs ${(stats.feePending || 0).toLocaleString()} pending`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Attendance Trend (Last 7 Days)</h2>
          {attendanceTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={attendanceTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="present" fill="#3b82f6" name="Present" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absent" fill="#ef4444" name="Absent" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-56 flex items-center justify-center text-gray-400 text-sm">No attendance data yet</div>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            {[
              { label: 'Add New Student', href: '/admin/students', color: 'bg-blue-50 text-blue-700 hover:bg-blue-100' },
              { label: 'Add New Teacher', href: '/admin/teachers', color: 'bg-purple-50 text-purple-700 hover:bg-purple-100' },
              { label: 'Mark Attendance', href: '/admin/attendance', color: 'bg-green-50 text-green-700 hover:bg-green-100' },
              { label: 'Manage Fees', href: '/admin/fees', color: 'bg-orange-50 text-orange-700 hover:bg-orange-100' },
            ].map(action => (
              <a
                key={action.href}
                href={action.href}
                className={`flex items-center justify-between p-3 rounded-lg font-medium text-sm transition-colors ${action.color}`}
              >
                {action.label}
                <span>&rarr;</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
