import { CalendarClock, Upload } from 'lucide-react'
import { formatDate } from '../utils/lms'

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800',
  submitted: 'bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-800',
  graded: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800',
}

const statusLabels = {
  pending: 'Pending',
  submitted: 'Submitted',
  graded: 'Graded',
}

export default function AssignmentItem({ assignment, onSubmit }) {
  const { id, title, due, points, status, score } = assignment

  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-medium text-slate-900 dark:text-white">{title}</p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <CalendarClock className="h-3.5 w-3.5" />
          Due {formatDate(due)} · {points} points
        </p>
      </div>

      <div className="flex items-center gap-3">
        {status === 'graded' && (
          <span className="text-sm font-semibold text-slate-900 dark:text-white">
            {score} / {points}
          </span>
        )}

        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyles[status]}`}
        >
          {statusLabels[status]}
        </span>

        {status === 'pending' && (
          <button
            onClick={() => onSubmit(id)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-lms px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            <Upload className="h-3.5 w-3.5" />
            Submit
          </button>
        )}
      </div>
    </li>
  )
}