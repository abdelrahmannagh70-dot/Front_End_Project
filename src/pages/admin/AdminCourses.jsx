import { useState } from 'react'
import { Plus, Pencil, Trash2, BookMarked } from 'lucide-react'
import { useAdmin } from '../../hooks/useAdmin'
import { useStore } from '../../context/StoreContext'
import { countRegistrations } from '../../utils/adminStats'
import Modal from '../../components/admin/Modal'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import CourseForm from '../../components/admin/CourseForm'
import { iconBtn, primaryBtn } from '../../components/admin/formStyles'

export default function AdminCourses() {
  const { state, actions } = useAdmin()
  const { state: store } = useStore()
  const { catalog } = state
  const registrations = countRegistrations(store)

  const [formFor, setFormFor] = useState(null) // null | 'new' | course
  const [toDelete, setToDelete] = useState(null)
  const [notice, setNotice] = useState('')

  function handleSubmit(course) {
    if (formFor === 'new') {
      actions.addCourse(course)
      setNotice(`${course.code} was added to the registration catalog.`)
    } else {
      actions.updateCourse(formFor.code, course)
      setNotice(`${course.code} was updated.`)
    }
    setFormFor(null)
  }

  function confirmDelete() {
    actions.deleteCourse(toDelete)
    setNotice(`${toDelete.code} was removed from the catalog.`)
    setToDelete(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Courses</h2>
          <p className="mt-1 text-slate-600">
            This catalog is what students see in SIS → Registration.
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
          Add course
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800 ring-1 ring-emerald-200"
        >
          {notice}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Code</th>
              <th className="px-4 py-3 font-medium">Course</th>
              <th className="px-4 py-3 font-medium">Instructor</th>
              <th className="px-4 py-3 font-medium">Schedule</th>
              <th className="px-4 py-3 font-medium">Credits</th>
              <th className="px-4 py-3 font-medium">Seats</th>
              <th className="px-4 py-3 font-medium">Registered</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {catalog.map((c) => (
              <tr key={c.code} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{c.code}</td>
                <td className="px-4 py-3 font-medium text-slate-900">{c.name}</td>
                <td className="px-4 py-3 text-slate-600">{c.instructor}</td>
                <td className="px-4 py-3 text-slate-600">
                  {c.days} · {c.time}
                </td>
                <td className="px-4 py-3 text-slate-600">{c.credits}</td>
                <td className="px-4 py-3">
                  {c.seats === 0 ? (
                    <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-200">
                      Full
                    </span>
                  ) : (
                    <span className="text-slate-600">{c.seats}</span>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-600">{registrations[c.code] ?? 0}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setNotice('')
                        setFormFor(c)
                      }}
                      className={iconBtn}
                      aria-label={`Edit ${c.code}`}
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setToDelete(c)}
                      className={`${iconBtn} hover:bg-red-50 hover:text-red-600`}
                      aria-label={`Delete ${c.code}`}
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {catalog.length === 0 && (
          <div className="px-4 py-12 text-center text-sm text-slate-500">
            <BookMarked className="mx-auto mb-2 h-8 w-8 text-slate-300" />
            The catalog is empty. Add a course so students can register.
          </div>
        )}
      </div>

      {formFor && (
        <Modal
          title={formFor === 'new' ? 'Add course' : `Edit ${formFor.code}`}
          description="Students see this course in their registration list."
          onClose={() => setFormFor(null)}
        >
          <CourseForm
            course={formFor === 'new' ? null : formFor}
            courses={catalog}
            onSubmit={handleSubmit}
            onCancel={() => setFormFor(null)}
          />
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Remove course?"
          message={`${toDelete.code} — ${toDelete.name} will disappear from the registration list. ${
            registrations[toDelete.code]
              ? `${registrations[toDelete.code]} student(s) are currently registered for it.`
              : ''
          }`}
          confirmLabel="Remove"
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  )
}
