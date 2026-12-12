import ApplicationTimeline from './ApplicationTimeline'
import { STAGES, completedCount, getStatusLabel } from '../utils/admissions'

const badgeStyles = {
  Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800',
  Submitted: 'bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-800',
  'In progress': 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800',
  Rejected: 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800',
}

export default function ApplicationCard({ application }) {
  const status = getStatusLabel(application)

  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-slate-500 dark:text-slate-400">{application.id}</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
            {application.program}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {application.type} · {application.intake}
          </p>
        </div>

        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${badgeStyles[status]}`}
        >
          {status}
        </span>
      </div>

      <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
        {completedCount(application)} of {STAGES.length} steps completed
      </p>

      {application.rejected && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-800">
          This application was not approved. Please contact the admissions office.
        </p>
      )}

      <div className="mt-5">
        <ApplicationTimeline application={application} />
      </div>
    </section>
  )
}