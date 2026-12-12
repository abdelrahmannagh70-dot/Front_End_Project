import { Link } from 'react-router-dom'
import { User, Clock, ArrowUpRight, CheckCircle2 } from 'lucide-react'
import ProgressBar from './ProgressBar'

export default function CourseCard({ course }) {
  const pending = course.assignments.filter((a) => a.status === 'pending').length

  return (
    <Link
      to={`/lms/${course.id}`}
      className="group flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/90 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:ring-emerald-200 dark:bg-slate-900 dark:ring-slate-800 dark:hover:ring-emerald-700/70"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-xs font-semibold text-lms ring-1 ring-inset ring-emerald-200/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800">
          {course.code}
        </span>
        {pending > 0 ? (
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800">
            {pending} {pending === 1 ? 'assignment' : 'assignments'} due
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800">
            <CheckCircle2 className="h-3 w-3" />
            On track
          </span>
        )}
      </div>

      <h3 className="mt-3.5 flex items-start justify-between gap-2 text-base font-semibold text-slate-900 group-hover:text-lms dark:text-white dark:group-hover:text-emerald-400">
        <span>{course.name}</span>
        <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-lms dark:group-hover:text-emerald-400" />
      </h3>

      <div className="mt-2.5 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
        <p className="flex items-center gap-2">
          <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{course.instructor}</span>
        </p>
        <p className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{course.schedule}</span>
        </p>
      </div>

      <div className="mt-auto pt-5">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600 dark:text-slate-400">Course progress</span>
          <span className="font-semibold text-slate-900 dark:text-white">{course.progress}%</span>
        </div>
        <ProgressBar value={course.progress} />
      </div>
    </Link>
  )
}
