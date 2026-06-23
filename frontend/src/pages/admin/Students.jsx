import { useEffect, useState } from 'react'
import { Plus, Search, Edit2, Trash2, X } from 'lucide-react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

function StudentModal({ student, classes, onClose, onSave }) {
  const [form, setForm] = useState({
    name: student?.user?.name || '',
    email: student?.user?.email || '',
    password: '',
    rollNumber: student?.rollNumber || '',
    classId: student?.class?._id || '',
    gender: student?.gender || 'male',
    parentName: student?.parentName || '',
    parentPhone: student?.parentPhone || '',
    dateOfBirth: student?.dateOfBirth ? student.dateOfBirth.split('T')[0] : '',
    bloodGroup: student?.bloodGroup || '',
    isActive: student?.user?.isActive !== false,
  })

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      if (student) {
        await api.put(`/students/${student._id}`, form)
        toast.success('Student updated')
      } else {
        await api.post('/students', form)
        toast.success('Student added')
      }
      onSave()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving student')
    }
  }

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">{student ? 'Edit Student' : 'Add Student'}</h2>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 grid grid-cols-2 gap-4">
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input className="input" value={form.name} onChange={e => set('name', e.target.value)} required />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} required />
          </div>
          {!student && (
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" className="input" value={form.password} onChange={e => set('password', e.target.value)} placeholder="Default: student123" />
            </div>
          )}
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number</label>
            <input className="input" value={form.rollNumber} onChange={e => set('rollNumber', e.target.value)} required />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
            <select className="input" value={form.classId} onChange={e => set('classId', e.target.value)} required>
              <option value="">Select class</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
            </select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
            <select className="input" value={form.gender} onChange={e => set('gender', e.target.value)}>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
            <input type="date" className="input" value={form.dateOfBirth} onChange={e => set('dateOfBirth', e.target.value)} />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
            <input className="input" value={form.bloodGroup} onChange={e => set('bloodGroup', e.target.value)} placeholder="A+, B-, O+..." />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Parent Name</label>
            <input className="input" value={form.parentName} onChange={e => set('parentName', e.target.value)} />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Parent Phone</label>
            <input className="input" value={form.parentPhone} onChange={e => set('parentPhone', e.target.value)} />
          </div>
          {student && (
            <div className="col-span-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={e => set('isActive', e.target.checked)} className="w-4 h-4" />
                <span className="text-sm font-medium text-gray-700">Active account</span>
              </label>
            </div>
          )}
          <div className="col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{student ? 'Update' : 'Add Student'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Students() {
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)

  const fetchAll = async () => {
    setLoading(true)
    const [s, c] = await Promise.all([api.get('/students'), api.get('/classes')])
    setStudents(s.data.students || [])
    setClasses(c.data)
    setLoading(false)
  }

  useEffect(() => { fetchAll() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this student?')) return
    try {
      await api.delete(`/students/${id}`)
      toast.success('Student deleted')
      fetchAll()
    } catch {
      toast.error('Failed to delete')
    }
  }

  const filtered = students.filter(s =>
    s.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNumber?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Students</h1>
          <p className="text-gray-500 text-sm">{students.length} total students</p>
        </div>
        <button onClick={() => setModal('new')} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Student
        </button>
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center gap-2 flex-1 max-w-sm border border-gray-300 rounded-lg px-3 py-2">
            <Search size={16} className="text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or roll number..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-transparent text-sm flex-1 focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  {['Roll No', 'Name', 'Class', 'Parent', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-gray-500 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(s => (
                  <tr key={s._id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-mono text-xs text-gray-600">{s.rollNumber}</td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-gray-900">{s.user?.name}</p>
                        <p className="text-xs text-gray-500">{s.user?.email}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{s.class?.name} - {s.class?.section}</td>
                    <td className="py-3 px-4 text-gray-600">{s.parentName || '—'}</td>
                    <td className="py-3 px-4">
                      {s.user?.isActive ? <span className="badge-green">Active</span> : <span className="badge-red">Inactive</span>}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setModal(s)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded">
                          <Edit2 size={15} />
                        </button>
                        <button onClick={() => handleDelete(s._id)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="py-12 text-center text-gray-400">No students found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <StudentModal
          student={modal === 'new' ? null : modal}
          classes={classes}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); fetchAll() }}
        />
      )}
    </div>
  )
}
