import { Check } from 'lucide-react'
import { STAGES, completedCount, formatFullDate } from '../utils/admissions'

export default function ApplicationTimeline({ application }) {
  const done = completedCount(application)

  return (
    <ol>
      {STAGES.map((label, i) => {
        const isDone = i < done
        const isCurrent = i === done
        const isLast = i === STAGES.length - 1

        let circle = 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
        if (isCurrent) circle = 'bg-white text-admissions ring-2 ring-admissions dark:bg-slate-900 dark:text-amber-400'
        if (isDone) circle = 'bg-admissions text-white'

        let caption = 'Pending'
        if (isCurrent) caption = 'In progress'
        if (isDone) caption = formatFullDate(application.stageDates[i])

        return (
          <li key={label} className="relative flex gap-4 pb-7 last:pb-0">
            {!isLast && (
              <span
                className={`absolute bottom-0 left-4 top-8 -ml-px w-0.5 ${
                  isDone ? 'bg-admissions' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
            )}

            <div
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${circle}`}
            >
              {isDone ? <Check className="h-4 w-4" /> : i + 1}
            </div>

            <div className="pt-1">
              <p
                className={`text-sm font-medium ${
                  isDone || isCurrent ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {label}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{caption}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}