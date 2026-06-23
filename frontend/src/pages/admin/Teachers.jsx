import { useEffect, useState } from 'react'
import { Plus, Edit2, Trash2, X, Search } from 'lucide-react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

function TeacherModal({ teacher, onClose, onSave }) {
  const [form, setForm] = useState({
    name: teacher?.user?.name || '',
    email: teacher?.user?.email || '',
    password: '',
    employeeId: teacher?.employeeId || '',
    qualification: teacher?.qualification || '',
    experience: teacher?.experience || 0,
    salary: teacher?.salary || 0,
    specialization: teacher?.specialization || '',
  })

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      if (teacher) {
        await api.put(`/teachers/${teacher._id}`, form)
        toast.success('Teacher updated')
      } else {
        await api.post('/teachers', form)
        toast.success('Teacher added')
      }
      onSave()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving teacher')
    }
  }

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">{teacher ? 'Edit Teacher' : 'Add Teacher'}</h2>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input className="input" value={form.name} onChange={e => set('name', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} required />
          </div>
          {!teacher && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" className="input" value={form.password} onChange={e => set('password', e.target.value)} placeholder="Default: teacher123" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Employee ID</label>
            <input className="input" value={form.employeeId} onChange={e => set('employeeId', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Qualification</label>
            <input className="input" value={form.qualification} onChange={e => set('qualification', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
            <input className="input" value={form.specialization} onChange={e => set('specialization', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Experience (years)</label>
            <input type="number" min="0" className="input" value={form.experience} onChange={e => set('experience', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Salary (Rs)</label>
            <input type="number" min="0" className="input" value={form.salary} onChange={e => set('salary', e.target.value)} />
          </div>
          <div className="col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{teacher ? 'Update' : 'Add Teacher'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Teachers() {
  const [teachers, setTeachers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)

  const fetchAll = async () => {
    setLoading(true)
    const res = await api.get('/teachers')
    setTeachers(res.data)
    setLoading(false)
  }

  useEffect(() => { fetchAll() }, [])

  const handleDelete = async id => {
    if (!confirm('Delete this teacher?')) return
    try {
      await api.delete(`/teachers/${id}`)
      toast.success('Teacher deleted')
      fetchAll()
    } catch {
      toast.error('Failed to delete')
    }
  }

  const filtered = teachers.filter(t =>
    t.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    t.employeeId?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Teachers</h1>
          <p className="text-gray-500 text-sm">{teachers.length} staff members</p>
        </div>
        <button onClick={() => setModal('new')} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Teacher
        </button>
      </div>

      <div className="card">
        <div className="flex items-center gap-2 flex-1 max-w-sm border border-gray-300 rounded-lg px-3 py-2 mb-4">
          <Search size={16} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search teachers..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-sm flex-1 focus:outline-none"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  {['Employee ID', 'Name', 'Qualification', 'Experience', 'Specialization', 'Actions'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-gray-500 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(t => (
                  <tr key={t._id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-mono text-xs text-gray-600">{t.employeeId}</td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-gray-900">{t.user?.name}</p>
                        <p className="text-xs text-gray-500">{t.user?.email}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{t.qualification || '—'}</td>
                    <td className="py-3 px-4 text-gray-600">{t.experience} yr{t.experience !== 1 ? 's' : ''}</td>
                    <td className="py-3 px-4 text-gray-600">{t.specialization || '—'}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setModal(t)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded">
                          <Edit2 size={15} />
                        </button>
                        <button onClick={() => handleDelete(t._id)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="py-12 text-center text-gray-400">No teachers found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <TeacherModal
          teacher={modal === 'new' ? null : modal}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); fetchAll() }}
        />
      )}
    </div>
  )
}
