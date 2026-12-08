import { Link } from 'react-router-dom'
import { User, Clock } from 'lucide-react'
import ProgressBar from './ProgressBar'

export default function CourseCard({ course }) {
  const pending = course.assignments.filter((a) => a.status === 'pending').length

  return (
    <Link
      to={`/lms/${course.id}`}
      className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="flex items-center justify-between">
        <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-medium text-lms">
          {course.code}
        </span>
        {pending > 0 && (
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
            {pending} pending
          </span>
        )}
      </div>

      <h3 className="mt-3 text-lg font-semibold text-slate-900">{course.name}</h3>

      <div className="mt-2 space-y-1 text-xs text-slate-500">
        <p className="flex items-center gap-1.5">
          <User className="h-3.5 w-3.5" />
          {course.instructor}
        </p>
        <p className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          {course.schedule}
        </p>
      </div>

      <div className="mt-auto pt-5">
        <div className="mb-1.5 flex justify-between text-xs">
          <span className="text-slate-600">Course progress</span>
          <span className="font-medium text-slate-900">{course.progress}%</span>
        </div>
        <ProgressBar value={course.progress} />
      </div>
    </Link>
  )
}