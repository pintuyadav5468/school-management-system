import { useEffect, useState } from 'react'
import api from '../../api/axios'

const GRADE_COLOR = { 'A+': 'badge-green', A: 'badge-green', 'B+': 'badge-blue', B: 'badge-blue', 'C+': 'badge-yellow', C: 'badge-yellow', F: 'badge-red' }

export default function StudentGrades() {
  const [data, setData] = useState({ grades: [], bySubject: [] })
  const [studentId, setStudentId] = useState(null)
  const [term, setTerm] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/auth/me').then(r => {
      if (r.data.profile?._id) setStudentId(r.data.profile._id)
    })
  }, [])

  useEffect(() => {
    if (!studentId) return
    setLoading(true)
    const params = term ? `?term=${term}` : ''
    api.get(`/grades/student/${studentId}${params}`)
      .then(r => setData(r.data))
      .finally(() => setLoading(false))
  }, [studentId, term])

  const avg = data.grades.length
    ? (data.grades.reduce((s, g) => s + (g.marksObtained / g.fullMarks) * 100, 0) / data.grades.length).toFixed(1)
    : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Grades</h1>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="card text-center">
          <p className="text-2xl font-bold text-blue-600">{data.grades.length}</p>
          <p className="text-sm text-gray-500">Total Exams</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-green-600">{avg}%</p>
          <p className="text-sm text-gray-500">Average Score</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-purple-600">{data.bySubject.length}</p>
          <p className="text-sm text-gray-500">Subjects</p>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Results</h2>
          <select className="input w-32" value={term} onChange={e => setTerm(e.target.value)}>
            <option value="">All Terms</option>
            <option value="term1">Term 1</option>
            <option value="term2">Term 2</option>
            <option value="term3">Term 3</option>
            <option value="annual">Annual</option>
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
        ) : data.bySubject.length > 0 ? (
          <div className="space-y-4">
            {data.bySubject.map(({ subject, grades }) => (
              <div key={subject._id} className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-2 flex items-center justify-between">
                  <span className="font-medium text-gray-900">{subject.name}</span>
                  <span className="badge-blue">{subject.code}</span>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-2 px-4 text-gray-500 font-medium">Exam</th>
                      <th className="text-left py-2 px-4 text-gray-500 font-medium">Marks</th>
                      <th className="text-left py-2 px-4 text-gray-500 font-medium">%</th>
                      <th className="text-left py-2 px-4 text-gray-500 font-medium">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {grades.map(g => (
                      <tr key={g._id} className="hover:bg-gray-50">
                        <td className="py-2 px-4 text-gray-600 capitalize">{g.examType?.replace('_', ' ')} — {g.term}</td>
                        <td className="py-2 px-4">{g.marksObtained}/{g.fullMarks}</td>
                        <td className="py-2 px-4 text-gray-600">{((g.marksObtained / g.fullMarks) * 100).toFixed(1)}%</td>
                        <td className="py-2 px-4"><span className={GRADE_COLOR[g.grade] || 'badge-yellow'}>{g.grade}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-400 py-12">No grades yet</p>
        )}
      </div>
    </div>
  )
}
