import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  User,
  Clock,
  FileText,
  Video,
  Layers,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { getStudentData } from '../data/studentData'
import AssignmentItem from '../components/AssignmentItem'
import ProgressBar from '../components/ProgressBar'

const materialIcons = {
  PDF: FileText,
  Video: Video,
  Slides: Layers,
}

function loadSubmittedIds(studentId) {
  try {
    const saved = localStorage.getItem(`uni-portal-submissions-${studentId}`)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export default function CourseDetail() {
  const { courseId } = useParams()
  const { user } = useAuth()
  const data = getStudentData(user.studentId)
  const [submittedIds, setSubmittedIds] = useState(() =>
    loadSubmittedIds(user.studentId)
  )
  const [activeMaterial, setActiveMaterial] = useState(null)

  const course = data?.lms.courses.find((c) => c.id === courseId)

  if (!course) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200">
        <h2 className="text-2xl font-bold text-slate-900">Course not found</h2>
        <p className="mt-2 text-slate-600">
          This course does not exist or is not part of your record.
        </p>
        <Link
          to="/lms"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-lms hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to my courses
        </Link>
      </div>
    )
  }

  const assignments = course.assignments.map((a) =>
    submittedIds.includes(a.id) ? { ...a, status: 'submitted' } : a
  )
  const pendingCount = assignments.filter((a) => a.status === 'pending').length

  function handleSubmit(assignmentId) {
    if (submittedIds.includes(assignmentId)) return
    const next = [...submittedIds, assignmentId]
    setSubmittedIds(next)
    localStorage.setItem(
      `uni-portal-submissions-${user.studentId}`,
      JSON.stringify(next)
    )
  }

  return (
    <div className="space-y-6">
      <Link
        to="/lms"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-lms"
      >
        <ArrowLeft className="h-4 w-4" />
        All courses
      </Link>

      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <span className="rounded-md bg-emerald-50 px-2.5 py-1 font-mono text-xs font-semibold text-lms">
          {course.code}
        </span>
        <h2 className="mt-2.5 text-2xl font-bold text-slate-900">{course.name}</h2>

        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-4 w-4" />
            {course.instructor}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {course.schedule}
          </span>
        </div>

        <div className="mt-6 max-w-md">
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="text-slate-600">Course progress</span>
            <span className="font-semibold text-slate-900">{course.progress}%</span>
          </div>
          <ProgressBar value={course.progress} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Assignments</h3>
            <span className="text-sm text-slate-500">{pendingCount} pending</span>
          </div>

          <ul className="mt-2 divide-y divide-slate-100">
            {assignments.map((a) => (
              <AssignmentItem key={a.id} assignment={a} onSubmit={handleSubmit} />
            ))}
          </ul>
        </section>

        <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Course materials</h3>

          <ul className="mt-4 space-y-2">
            {course.materials.map((m) => {
              const Icon = materialIcons[m.type] ?? FileText
              const isSelected = activeMaterial?.id === m.id

              return (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => setActiveMaterial(isSelected ? null : m)}
                    className={`flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition ${
                      isSelected
                        ? 'bg-emerald-50 ring-1 ring-emerald-200'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="rounded-lg bg-emerald-50 p-2 text-lms">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {m.title}
                      </p>
                      <p className="text-xs text-slate-500">{m.type}</p>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </button>
                </li>
              )
            })}
          </ul>

          {activeMaterial && (
            <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700 ring-1 ring-slate-200">
              <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                <CheckCircle2 className="h-3.5 w-3.5 text-lms" />
                {activeMaterial.title}
              </p>
              <p className="mt-1 text-slate-500">
                Format: {activeMaterial.type} · Included in {course.code} course pack.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
