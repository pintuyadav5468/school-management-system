import { useEffect, useState } from 'react'
import { Plus, Edit2, Trash2, X } from 'lucide-react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

function SubjectModal({ subject, teachers, classes, onClose, onSave }) {
  const [form, setForm] = useState({
    name: subject?.name || '',
    code: subject?.code || '',
    teacher: subject?.teacher?._id || '',
    class: subject?.class?._id || '',
    fullMarks: subject?.fullMarks || 100,
    passMarks: subject?.passMarks || 40,
    description: subject?.description || '',
  })

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      if (subject) {
        await api.put(`/subjects/${subject._id}`, form)
        toast.success('Subject updated')
      } else {
        await api.post('/subjects', form)
        toast.success('Subject added')
      }
      onSave()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving subject')
    }
  }

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">{subject ? 'Edit Subject' : 'Add Subject'}</h2>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject Name</label>
              <input className="input" value={form.name} onChange={e => set('name', e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
              <input className="input uppercase" value={form.code} onChange={e => set('code', e.target.value.toUpperCase())} required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
            <select className="input" value={form.class} onChange={e => set('class', e.target.value)}>
              <option value="">Select class</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teacher</label>
            <select className="input" value={form.teacher} onChange={e => set('teacher', e.target.value)}>
              <option value="">Select teacher</option>
              {teachers.map(t => <option key={t._id} value={t._id}>{t.user?.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Marks</label>
              <input type="number" min="1" className="input" value={form.fullMarks} onChange={e => set('fullMarks', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pass Marks</label>
              <input type="number" min="1" className="input" value={form.passMarks} onChange={e => set('passMarks', e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{subject ? 'Update' : 'Add Subject'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Subjects() {
  const [subjects, setSubjects] = useState([])
  const [teachers, setTeachers] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)

  const fetchAll = async () => {
    setLoading(true)
    const [s, t, c] = await Promise.all([api.get('/subjects'), api.get('/teachers'), api.get('/classes')])
    setSubjects(s.data)
    setTeachers(t.data)
    setClasses(c.data)
    setLoading(false)
  }

  useEffect(() => { fetchAll() }, [])

  const handleDelete = async id => {
    if (!confirm('Delete this subject?')) return
    try {
      await api.delete(`/subjects/${id}`)
      toast.success('Subject deleted')
      fetchAll()
    } catch {
      toast.error('Failed to delete')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subjects</h1>
          <p className="text-gray-500 text-sm">{subjects.length} subjects</p>
        </div>
        <button onClick={() => setModal('new')} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Subject
        </button>
      </div>

      <div className="card">
        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  {['Code', 'Subject', 'Teacher', 'Class', 'Marks', 'Actions'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-gray-500 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {subjects.map(s => (
                  <tr key={s._id} className="hover:bg-gray-50">
                    <td className="py-3 px-4"><span className="badge-blue">{s.code}</span></td>
                    <td className="py-3 px-4 font-medium text-gray-900">{s.name}</td>
                    <td className="py-3 px-4 text-gray-600">{s.teacher?.user?.name || '—'}</td>
                    <td className="py-3 px-4 text-gray-600">{s.class ? `${s.class.name} - ${s.class.section}` : '—'}</td>
                    <td className="py-3 px-4 text-gray-600">{s.passMarks}/{s.fullMarks}</td>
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
                {subjects.length === 0 && (
                  <tr><td colSpan={6} className="py-12 text-center text-gray-400">No subjects yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <SubjectModal
          subject={modal === 'new' ? null : modal}
          teachers={teachers}
          classes={classes}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); fetchAll() }}
        />
      )}
    </div>
  )
}
