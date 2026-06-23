import { useEffect, useState } from 'react'
import api from '../../api/axios'
import { format } from 'date-fns'

const STATUS_BADGE = { paid: 'badge-green', pending: 'badge-yellow', overdue: 'badge-red', partial: 'badge-blue' }

export default function StudentFees() {
  const [fees, setFees] = useState([])
  const [studentId, setStudentId] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/auth/me').then(r => {
      if (r.data.profile?._id) setStudentId(r.data.profile._id)
    })
  }, [])

  useEffect(() => {
    if (!studentId) return
    setLoading(true)
    api.get(`/fees/student/${studentId}`).then(r => setFees(r.data)).finally(() => setLoading(false))
  }, [studentId])

  const totalDue = fees.filter(f => f.status !== 'paid').reduce((s, f) => s + (f.amount - f.paidAmount), 0)
  const totalPaid = fees.filter(f => f.status === 'paid').reduce((s, f) => s + f.paidAmount, 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Fees</h1>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="card text-center">
          <p className="text-2xl font-bold text-green-600">Rs {totalPaid.toLocaleString()}</p>
          <p className="text-sm text-gray-500">Total Paid</p>
        </div>
        <div className="card text-center">
          <p className={`text-2xl font-bold ${totalDue > 0 ? 'text-red-600' : 'text-gray-400'}`}>Rs {totalDue.toLocaleString()}</p>
          <p className="text-sm text-gray-500">Amount Due</p>
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">Fee Records</h2>
        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  {['Type', 'Amount', 'Paid', 'Due Date', 'Status', 'Receipt'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-gray-500 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {fees.map(f => (
                  <tr key={f._id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-900 capitalize">{f.feeType}</td>
                    <td className="py-3 px-4 text-gray-900">Rs {f.amount.toLocaleString()}</td>
                    <td className="py-3 px-4 text-gray-600">Rs {f.paidAmount.toLocaleString()}</td>
                    <td className="py-3 px-4 text-gray-600">{format(new Date(f.dueDate), 'MMM d, yyyy')}</td>
                    <td className="py-3 px-4">
                      <span className={STATUS_BADGE[f.status]}>{f.status.charAt(0).toUpperCase() + f.status.slice(1)}</span>
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-400">{f.receiptNumber || '—'}</td>
                  </tr>
                ))}
                {fees.length === 0 && (
                  <tr><td colSpan={6} className="py-12 text-center text-gray-400">No fee records</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
