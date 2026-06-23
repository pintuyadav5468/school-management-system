import { useEffect, useState } from 'react'
import { Plus, Edit2, Trash2, X } from 'lucide-react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

function ClassModal({ cls, teachers, onClose, onSave }) {
  const [form, setForm] = useState({
    name: cls?.name || '',
    section: cls?.section || '',
    grade: cls?.grade || 1,
    room: cls?.room || '',
    capacity: cls?.capacity || 40,
    classTeacher: cls?.classTeacher?._id || '',
  })

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      if (cls) {
        await api.put(`/classes/${cls._id}`, form)
        toast.success('Class updated')
      } else {
        await api.post('/classes', form)
        toast.success('Class created')
      }
      onSave()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving class')
    }
  }

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">{cls ? 'Edit Class' : 'Add Class'}</h2>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Class Name</label>
              <input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Grade 10" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
              <input className="input" value={form.section} onChange={e => set('section', e.target.value)} placeholder="A, B, C..." required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Grade Level</label>
              <input type="number" min="1" max="12" className="input" value={form.grade} onChange={e => set('grade', e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Room</label>
              <input className="input" value={form.room} onChange={e => set('room', e.target.value)} placeholder="Room 101" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
            <input type="number" min="1" className="input" value={form.capacity} onChange={e => set('capacity', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Class Teacher</label>
            <select className="input" value={form.classTeacher} onChange={e => set('classTeacher', e.target.value)}>
              <option value="">Select teacher (optional)</option>
              {teachers.map(t => <option key={t._id} value={t._id}>{t.user?.name}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{cls ? 'Update' : 'Create Class'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Classes() {
  const [classes, setClasses] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)

  const fetchAll = async () => {
    setLoading(true)
    const [c, t] = await Promise.all([api.get('/classes'), api.get('/teachers')])
    setClasses(c.data)
    setTeachers(t.data)
    setLoading(false)
  }

  useEffect(() => { fetchAll() }, [])

  const handleDelete = async id => {
    if (!confirm('Delete this class?')) return
    try {
      await api.delete(`/classes/${id}`)
      toast.success('Class deleted')
      fetchAll()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Classes</h1>
          <p className="text-gray-500 text-sm">{classes.length} classes</p>
        </div>
        <button onClick={() => setModal('new')} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Class
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map(c => (
            <div key={c._id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{c.name} — {c.section}</h3>
                  <p className="text-sm text-gray-500">Grade {c.grade}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setModal(c)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded">
                    <Edit2 size={15} />
                  </button>
                  <button onClick={() => handleDelete(c._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <div className="space-y-1 text-sm text-gray-600">
                {c.room && <p>Room: {c.room}</p>}
                <p>Capacity: {c.capacity}</p>
                {c.classTeacher && <p>Teacher: {c.classTeacher?.user?.name || 'Assigned'}</p>}
              </div>
            </div>
          ))}
          {classes.length === 0 && (
            <div className="col-span-3 py-16 text-center text-gray-400">No classes yet. Add your first class.</div>
          )}
        </div>
      )}

      {modal && (
        <ClassModal
          cls={modal === 'new' ? null : modal}
          teachers={teachers}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); fetchAll() }}
        />
      )}
    </div>
  )
}
