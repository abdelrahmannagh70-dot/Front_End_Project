import { useState } from 'react'
import { Lock, Trash2, Plus, Award } from 'lucide-react'
import { useAdmin } from '../../hooks/useAdmin'
import { studentData } from '../../data/studentData'
import { calcGpa } from '../../utils/gpa'
import { GRADES, validateGrade } from '../../utils/adminValidation'
import GradeBadge from '../../components/GradeBadge'
import FormField from '../../components/FormField'
import { adminInput, iconBtn, primaryBtn } from '../../components/admin/formStyles'

const emptyForm = { code: '', name: '', term: '', credits: 3, grade: 'A' }

export default function AdminGrades() {
  const { state, actions } = useAdmin()

  // Only students that have an academic record in SIS can receive grades.
  const eligible = state.students.filter((s) => studentData[s.studentId])

  const [selectedId, setSelectedId] = useState(eligible[0]?.studentId ?? '')
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')

  const student = eligible.find((s) => s.studentId === selectedId) ?? null

  if (eligible.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <Award className="mx-auto mb-3 h-8 w-8 text-slate-300 dark:text-slate-600" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">No students with academic records</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Grades can only be posted for students who already have a SIS record.
        </p>
      </div>
    )
  }

  const baseRows = studentData[selectedId]?.sis.transcript ?? []
  const postedRows = state.grades.filter((g) => g.studentId === selectedId)
  const allRows = [
    ...baseRows.map((r) => ({ ...r, locked: true })),
    ...postedRows.map((r) => ({ ...r, locked: false })),
  ]
  const gpa = calcGpa(allRows)

  function update(field, value) {
    setForm({ ...form, [field]: value })
    if (errors[field]) setErrors({ ...errors, [field]: undefined })
    setNotice('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    const found = validateGrade(form, allRows)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    actions.addGrade(
      {
        id: `grade-${Date.now()}`,
        studentId: selectedId,
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        term: form.term.trim(),
        credits: Number(form.credits),
        grade: form.grade,
      },
      student.name
    )
    setNotice(`Grade ${form.grade} posted for ${form.code.trim().toUpperCase()}.`)
    setForm(emptyForm)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Grades</h2>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Post or remove grades. They appear in the student&apos;s transcript and GPA.
        </p>
      </div>

      <div className="max-w-sm">
        <FormField label="Student" htmlFor="g-student">
          <select
            id="g-student"
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value)
              setNotice('')
              setErrors({})
            }}
            className={adminInput()}
          >
            {eligible.map((s) => (
              <option key={s.id} value={s.studentId}>
                {s.name} ({s.studentId})
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <h3 className="font-semibold text-slate-900 dark:text-white">Transcript</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              GPA <span className="font-semibold text-slate-900 dark:text-white">{gpa.toFixed(2)}</span> ·{' '}
              {allRows.length} courses
            </p>
          </div>
          <div className="max-h-[28rem] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Course</th>
                  <th className="px-4 py-3 font-medium">Term</th>
                  <th className="px-4 py-3 font-medium">Cr.</th>
                  <th className="px-4 py-3 font-medium">Grade</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {allRows.map((r) => (
                  <tr key={`${r.term}-${r.code}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-2.5 font-mono text-xs text-slate-500 dark:text-slate-400">{r.code}</td>
                    <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{r.name}</td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{r.term}</td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{r.credits}</td>
                    <td className="px-4 py-2.5">
                      <GradeBadge grade={r.grade} />
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      {r.locked ? (
                        <span title="Imported record (read-only)">
                          <Lock className="ml-auto h-4 w-4 text-slate-300 dark:text-slate-600" />
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => actions.deleteGrade(r, student.name)}
                          className={`${iconBtn} hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400`}
                          aria-label={`Remove grade for ${r.code}`}
                          title="Remove"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="h-fit space-y-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
        >
          <h3 className="font-semibold text-slate-900 dark:text-white">Post a grade</h3>

          {notice && (
            <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800">
              {notice}
            </p>
          )}

          <div className="grid grid-cols-3 gap-3">
            <FormField label="Code" htmlFor="gr-code" error={errors.code}>
              <input
                id="gr-code"
                value={form.code}
                onChange={(e) => update('code', e.target.value)}
                placeholder="CS401"
                className={adminInput(errors.code)}
              />
            </FormField>
            <div className="col-span-2">
              <FormField label="Course name" htmlFor="gr-name" error={errors.name}>
                <input
                  id="gr-name"
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  className={adminInput(errors.name)}
                />
              </FormField>
            </div>
          </div>

          <FormField label="Term" htmlFor="gr-term" error={errors.term}>
            <input
              id="gr-term"
              value={form.term}
              onChange={(e) => update('term', e.target.value)}
              placeholder="Fall 26"
              className={adminInput(errors.term)}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Credits" htmlFor="gr-credits" error={errors.credits}>
              <input
                id="gr-credits"
                type="number"
                min="1"
                max="6"
                value={form.credits}
                onChange={(e) => update('credits', e.target.value)}
                className={adminInput(errors.credits)}
              />
            </FormField>
            <FormField label="Grade" htmlFor="gr-grade" error={errors.grade}>
              <select
                id="gr-grade"
                value={form.grade}
                onChange={(e) => update('grade', e.target.value)}
                className={adminInput(errors.grade)}
              >
                {GRADES.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </FormField>
          </div>

          <button type="submit" className={`${primaryBtn} w-full`}>
            <Plus className="h-4 w-4" />
            Post grade
          </button>
        </form>
      </div>
    </div>
  )
}
