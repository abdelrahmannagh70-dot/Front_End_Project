import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, User, Clock, FileText, Video, Layers } from 'lucide-react'
import { useStudent } from '../context/StoreContext'
import AssignmentItem from '../components/AssignmentItem'
import ProgressBar from '../components/ProgressBar'

const materialIcons = {
  PDF: FileText,
  Video: Video,
  Slides: Layers,
}

export default function CourseDetail() {
  const { courseId } = useParams()
  const { data, actions } = useStudent()

  const course = data?.lms.courses.find((c) => c.id === courseId)

  if (!course) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Course not found</h2>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          This course does not exist or is not part of your record.
        </p>
        <Link
          to="/lms"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-lms hover:underline dark:text-emerald-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to my courses
        </Link>
      </div>
    )
  }

  const pendingCount = course.assignments.filter((a) => a.status === 'pending').length

  function handleSubmit(assignmentId) {
    const assignment = course.assignments.find((a) => a.id === assignmentId)
    actions.submitAssignment(assignment, course.name)
  }

  return (
    <div className="space-y-6">
      <Link
        to="/lms"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-lms dark:text-slate-400 dark:hover:text-emerald-400"
      >
        <ArrowLeft className="h-4 w-4" />
        All courses
      </Link>

      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-medium text-lms dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-1 dark:ring-inset dark:ring-emerald-800">
          {course.code}
        </span>
        <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{course.name}</h2>

        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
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
            <span className="text-slate-600 dark:text-slate-400">Course progress</span>
            <span className="font-medium text-slate-900 dark:text-white">{course.progress}%</span>
          </div>
          <ProgressBar value={course.progress} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Assignments</h3>
            <span className="text-sm text-slate-500 dark:text-slate-400">{pendingCount} pending</span>
          </div>

          <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
            {course.assignments.map((a) => (
              <AssignmentItem key={a.id} assignment={a} onSubmit={handleSubmit} />
            ))}
          </ul>
        </section>

        <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Course materials</h3>

          <ul className="mt-4 space-y-3">
            {course.materials.map((m) => {
              const Icon = materialIcons[m.type]

              return (
                <li key={m.id} className="flex items-center gap-3">
                  <div className="rounded-lg bg-emerald-50 p-2 text-lms dark:bg-emerald-950/60 dark:text-emerald-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{m.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{m.type}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </aside>
      </div>
    </div>
  )
}