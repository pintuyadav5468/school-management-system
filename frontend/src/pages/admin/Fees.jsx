import { useEffect, useState } from 'react'
import { Plus, DollarSign, X } from 'lucide-react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const STATUS_BADGE = { paid: 'badge-green', pending: 'badge-yellow', overdue: 'badge-red', partial: 'badge-blue' }

function FeeModal({ students, onClose, onSave }) {
  const [form, setForm] = useState({ student: '', feeType: 'tuition', amount: '', dueDate: '', academicYear: new Date().getFullYear().toString(), term: 'term1' })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      await api.post('/fees', form)
      toast.success('Fee record created')
      onSave()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating fee')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">Create Fee Record</h2>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Student</label>
            <select className="input" value={form.student} onChange={e => set('student', e.target.value)} required>
              <option value="">Select student</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.user?.name} ({s.rollNumber})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fee Type</label>
              <select className="input" value={form.feeType} onChange={e => set('feeType', e.target.value)}>
                {['tuition', 'transport', 'library', 'lab', 'exam', 'other'].map(t => (
                  <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount (Rs)</label>
              <input type="number" min="1" className="input" value={form.amount} onChange={e => set('amount', e.target.value)} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Term</label>
              <select className="input" value={form.term} onChange={e => set('term', e.target.value)}>
                <option value="term1">Term 1</option>
                <option value="term2">Term 2</option>
                <option value="term3">Term 3</option>
                <option value="annual">Annual</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input type="date" className="input" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} required />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function PayModal({ fee, onClose, onSave }) {
  const [amount, setAmount] = useState(fee.amount - fee.paidAmount)

  const handlePay = async e => {
    e.preventDefault()
    try {
      await api.put(`/fees/${fee._id}/pay`, { paidAmount: Number(amount) })
      toast.success('Payment recorded')
      onSave()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error recording payment')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-sm">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">Record Payment</h2>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handlePay} className="p-6 space-y-4">
          <div className="bg-gray-50 rounded-lg p-3 text-sm">
            <p className="font-medium">{fee.student?.user?.name}</p>
            <p className="text-gray-500 capitalize">{fee.feeType} fee — Rs {fee.amount}</p>
            <p className="text-gray-500">Paid: Rs {fee.paidAmount} | Due: Rs {fee.amount - fee.paidAmount}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Amount (Rs)</label>
            <input type="number" min="1" max={fee.amount - fee.paidAmount} className="input" value={amount} onChange={e => setAmount(e.target.value)} required />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Record Payment</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminFees() {
  const [data, setData] = useState({ fees: [], summary: {} })
  const [students, setStudents] = useState([])
  const [filter, setFilter] = useState({ status: '', feeType: '' })
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [payModal, setPayModal] = useState(null)

  const fetchAll = async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filter.status) params.set('status', filter.status)
    if (filter.feeType) params.set('feeType', filter.feeType)
    const [feesRes, studentsRes] = await Promise.all([
      api.get(`/fees?${params}`),
      api.get('/students'),
    ])
    setData(feesRes.data)
    setStudents(studentsRes.data.students || [])
    setLoading(false)
  }

  useEffect(() => { fetchAll() }, [filter])

  const { fees, summary } = data

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fees</h1>
          <p className="text-gray-500 text-sm">{fees.length} records</p>
        </div>
        <button onClick={() => setModal('new')} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Fee
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Collected', value: `Rs ${(summary.collected || 0).toLocaleString()}`, color: 'text-green-600' },
          { label: 'Pending', value: `Rs ${(summary.pending || 0).toLocaleString()}`, color: 'text-yellow-600' },
          { label: 'Overdue Records', value: summary.overdue || 0, color: 'text-red-600' },
        ].map(s => (
          <div key={s.label} className="card text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex flex-wrap gap-3 mb-4">
          <select className="input w-36" value={filter.status} onChange={e => setFilter(f => ({ ...f, status: e.target.value }))}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
            <option value="partial">Partial</option>
          </select>
          <select className="input w-36" value={filter.feeType} onChange={e => setFilter(f => ({ ...f, feeType: e.target.value }))}>
            <option value="">All Types</option>
            {['tuition', 'transport', 'library', 'lab', 'exam', 'other'].map(t => (
              <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  {['Student', 'Type', 'Amount', 'Paid', 'Due Date', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-gray-500 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {fees.map(f => (
                  <tr key={f._id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">{f.student?.user?.name}</td>
                    <td className="py-3 px-4 text-gray-600 capitalize">{f.feeType}</td>
                    <td className="py-3 px-4 text-gray-900">Rs {f.amount.toLocaleString()}</td>
                    <td className="py-3 px-4 text-gray-600">Rs {f.paidAmount.toLocaleString()}</td>
                    <td className="py-3 px-4 text-gray-600">{format(new Date(f.dueDate), 'MMM d, yyyy')}</td>
                    <td className="py-3 px-4">
                      <span className={STATUS_BADGE[f.status]}>{f.status.charAt(0).toUpperCase() + f.status.slice(1)}</span>
                    </td>
                    <td className="py-3 px-4">
                      {f.status !== 'paid' && (
                        <button onClick={() => setPayModal(f)} className="flex items-center gap-1 text-xs text-green-700 bg-green-50 hover:bg-green-100 px-2 py-1 rounded">
                          <DollarSign size={12} /> Pay
                        </button>
                      )}
                      {f.receiptNumber && <p className="text-xs text-gray-400 mt-1">{f.receiptNumber}</p>}
                    </td>
                  </tr>
                ))}
                {fees.length === 0 && (
                  <tr><td colSpan={7} className="py-12 text-center text-gray-400">No fee records</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && <FeeModal students={students} onClose={() => setModal(null)} onSave={() => { setModal(null); fetchAll() }} />}
      {payModal && <PayModal fee={payModal} onClose={() => setPayModal(null)} onSave={() => { setPayModal(null); fetchAll() }} />}
    </div>
  )
}
