import { useState } from 'react'
import { CheckCircle2, XCircle, Loader2, UploadCloud, ClipboardCheck } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useAdmin } from '../../hooks/useAdmin'
import { useFaculty } from '../../hooks/useFaculty'
import { studentData } from '../../data/studentData'
import { GRADES } from '../../utils/adminValidation'
import { timeAgo } from '../../utils/merge'
import GradeBadge from '../../components/GradeBadge'
import FormField from '../../components/FormField'
import { facultyInput, facultyPrimaryBtn } from '../../components/admin/formStyles'

const DEFAULT_TERM = 'Spring 27'

function SyncStatus({ job }) {
  if (!job) return null
  const map = {
    running: [
      'bg-blue-50 text-blue-800 ring-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:ring-blue-800',
      Loader2,
      'Syncing grades to SIS (LMS → SIS)...',
    ],
    success: [
      'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800',
      CheckCircle2,
      'Grades were synchronized to the student records in SIS.',
    ],
    failed: [
      'bg-red-50 text-red-800 ring-red-200 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-800',
      XCircle,
      'The sync to SIS failed. Your grades are saved in the LMS; the IT administrator can retry the job from the Integration Hub.',
    ],
  }
  const [cls, Icon, text] = map[job.status]
  return (
    <div className={`flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm ring-1 ${cls}`}>
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${job.status === 'running' ? 'animate-spin' : ''}`} />
      <p>
        {text} <span className="opacity-70">{job.detail} · {timeAgo(job.createdAt)}</span>
      </p>
    </div>
  )
}

export default function FacultyGrades() {
  const { user } = useAuth()
  const { state, actions } = useAdmin()
  const { courses, rosterFor } = useFaculty()

  const [courseCode, setCourseCode] = useState(courses[0]?.code ?? '')
  const [term, setTerm] = useState(DEFAULT_TERM)
  const [picked, setPicked] = useState({}) // studentId -> grade
  const [error, setError] = useState('')

  const course = courses.find((c) => c.code === courseCode) ?? null
  const roster = course ? rosterFor(course.code) : []
  const lastGradesJob = state.syncJobs.find((j) => j.flow === 'grades')

  if (courses.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <ClipboardCheck className="mx-auto mb-3 h-8 w-8 text-slate-300 dark:text-slate-600" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">No classes assigned</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          No course in the catalog lists {user.name} as the instructor.
        </p>
      </div>
    )
  }

  // The grade this student already has for this course and term (SIS record + posted grades).
  function existingGrade(studentId) {
    const base = studentData[studentId]?.sis.transcript ?? []
    const posted = state.grades.filter((g) => g.studentId === studentId)
    return [...base, ...posted].find((t) => t.code === course.code && t.term === term.trim())
  }

  const toPublish = roster.filter((s) => picked[s.studentId] && !existingGrade(s.studentId))

  function publish() {
    if (term.trim().length < 3) {
      setError('Enter the term, like Spring 27.')
      return
    }
    if (toPublish.length === 0) {
      setError('Choose a grade for at least one student.')
      return
    }

    const stamp = Date.now()
    const grades = toPublish.map((s, i) => ({
      id: `grade-${stamp}-${i}`,
      studentId: s.studentId,
      code: course.code,
      name: course.name,
      term: term.trim(),
      credits: course.credits,
      grade: picked[s.studentId],
    }))

    setError('')
    actions.postGrades(
      grades,
      `${course.code} · ${grades.length} student${grades.length === 1 ? '' : 's'} · ${user.name}`
    )
    setPicked({})
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Gradebook</h2>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Enter grades in the LMS, then publish them. They are synchronized to the student
          records in SIS.
        </p>
      </div>

      <SyncStatus job={lastGradesJob} />

      <div className="grid gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800 sm:grid-cols-2">
        <FormField label="Course" htmlFor="f-course">
          <select
            id="f-course"
            value={courseCode}
            onChange={(e) => {
              setCourseCode(e.target.value)
              setPicked({})
              setError('')
            }}
            className={facultyInput()}
          >
            {courses.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Term" htmlFor="f-term">
          <input
            id="f-term"
            type="text"
            value={term}
            onChange={(e) => {
              setTerm(e.target.value)
              setPicked({})
            }}
            className={facultyInput()}
          />
        </FormField>
      </div>

      <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        {roster.length === 0 ? (
          <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
            No students are registered in {course.code} yet, so there is nobody to grade.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="px-5 py-3 font-medium">ID</th>
                  <th className="px-5 py-3 font-medium">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {roster.map((s) => {
                  const existing = existingGrade(s.studentId)
                  return (
                    <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">
                        {s.name}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-600 dark:text-slate-400">
                        {s.studentId}
                      </td>
                      <td className="px-5 py-3">
                        {existing ? (
                          <span className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <GradeBadge grade={existing.grade} />
                            Published
                          </span>
                        ) : (
                          <select
                            aria-label={`Grade for ${s.name}`}
                            value={picked[s.studentId] ?? ''}
                            onChange={(e) => {
                              setPicked({ ...picked, [s.studentId]: e.target.value })
                              setError('')
                            }}
                            className={`${facultyInput()} !w-32`}
                          >
                            <option value="">—</option>
                            {GRADES.map((g) => (
                              <option key={g} value={g}>
                                {g}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-800"
        >
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={publish}
          disabled={roster.length === 0}
          className={facultyPrimaryBtn}
        >
          <UploadCloud className="h-4 w-4" />
          Publish grades &amp; sync to SIS
          {toPublish.length > 0 && ` (${toPublish.length})`}
        </button>
      </div>
    </div>
  )
}
