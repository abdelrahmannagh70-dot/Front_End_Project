import { useState } from 'react'
import { Plus, Search, Pencil, Trash2, UserX, UserCheck, Users } from 'lucide-react'
import { useAdmin } from '../../hooks/useAdmin'
import { useStore } from '../../context/StoreContext'
import { studentData } from '../../data/studentData'
import { nextStudentId } from '../../utils/adminValidation'
import Modal from '../../components/admin/Modal'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import StudentForm from '../../components/admin/StudentForm'
import { adminInput, iconBtn, primaryBtn } from '../../components/admin/formStyles'

export default function AdminStudents() {
  const { state, actions } = useAdmin()
  const { state: store } = useStore()
  const { students } = state

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [formFor, setFormFor] = useState(null) // null | 'new' | student
  const [toDelete, setToDelete] = useState(null)
  const [notice, setNotice] = useState('')

  const q = query.trim().toLowerCase()
  const filtered = students.filter((s) => {
    const matchesQuery =
      q === '' ||
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.studentId.includes(q)
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter
    return matchesQuery && matchesStatus
  })

  function handleSubmit(values) {
    if (formFor === 'new') {
      const studentId = nextStudentId(students)
      actions.addStudent({
        id: `stu-${studentId}`,
        studentId,
        name: values.name,
        email: values.email,
        password: values.password,
        program: values.program,
        status: 'Active',
        createdAt: new Date().toISOString().slice(0, 10),
      })
      setNotice(`${values.name} was added with student ID ${studentId}.`)
    } else {
      const changes = {
        name: values.name,
        email: values.email,
        program: values.program,
      }
      if (values.password) changes.password = values.password
      actions.updateStudent(formFor.id, changes, values.name)
      setNotice(`${values.name} was updated.`)
    }
    setFormFor(null)
  }

  function confirmDelete() {
    actions.deleteStudent(toDelete)
    setNotice(`${toDelete.name} was removed.`)
    setToDelete(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Students</h2>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Create, edit, suspend or remove student accounts. Changes apply to sign-in right away.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setNotice('')
            setFormFor('new')
          }}
          className={primaryBtn}
        >
          <Plus className="h-4 w-4" />
          Add student
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800"
        >
          {notice}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email or ID..."
            className={`${adminInput()} pl-10`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`${adminInput()} sm:w-44`}
          aria-label="Filter by status"
        >
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3 font-medium">Student</th>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Program</th>
              <th className="px-4 py-3 font-medium">Registered</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((s) => {
              const registered = store[s.studentId]?.registeredCourses.length ?? 0
              const hasRecord = Boolean(studentData[s.studentId])
              const active = s.status === 'Active'

              return (
                <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900 dark:text-white">{s.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{s.email}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500 dark:text-slate-400">{s.studentId}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {s.program}
                    {!hasRecord && (
                      <span className="mt-0.5 block text-xs text-amber-600 dark:text-amber-400">
                        No academic record yet
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{registered} courses</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                        active
                          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800'
                          : 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800'
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setNotice('')
                          setFormFor(s)
                        }}
                        className={iconBtn}
                        aria-label={`Edit ${s.name}`}
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => actions.setStudentStatus(s, active ? 'Suspended' : 'Active')}
                        className={iconBtn}
                        aria-label={`${active ? 'Suspend' : 'Activate'} ${s.name}`}
                        title={active ? 'Suspend account' : 'Activate account'}
                      >
                        {active ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setToDelete(s)}
                        className={`${iconBtn} hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400`}
                        aria-label={`Delete ${s.name}`}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="px-4 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            <Users className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
            No students match your filters.
          </div>
        )}
      </div>

      <p className="text-sm text-slate-500 dark:text-slate-400">
        {filtered.length} of {students.length} students
      </p>

      {formFor && (
        <Modal
          title={formFor === 'new' ? 'Add student' : 'Edit student'}
          description={
            formFor === 'new'
              ? 'The student ID is generated automatically. They can sign in with this email and password.'
              : `Student ID ${formFor.studentId}`
          }
          onClose={() => setFormFor(null)}
        >
          <StudentForm
            student={formFor === 'new' ? null : formFor}
            students={students}
            onSubmit={handleSubmit}
            onCancel={() => setFormFor(null)}
          />
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete student?"
          message={`${toDelete.name} will lose access to the portal and any grades you posted for them will be removed.`}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  )
}
