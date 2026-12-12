import { CheckCircle2, Clock, AlertCircle } from 'lucide-react'

const docStatus = {
  verified: { label: 'Verified', icon: CheckCircle2, style: 'text-emerald-600 dark:text-emerald-400' },
  review: { label: 'Under review', icon: Clock, style: 'text-amber-600 dark:text-amber-400' },
  missing: { label: 'Missing', icon: AlertCircle, style: 'text-red-600 dark:text-red-400' },
}

export default function DocumentList({ documents }) {
  return (
    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
      {documents.map((doc) => {
        const { label, icon: Icon, style } = docStatus[doc.status]

        return (
          <li key={doc.id} className="flex items-center justify-between gap-3 py-3">
            <span className="text-sm text-slate-800 dark:text-slate-200">{doc.name}</span>
            <span className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-medium ${style}`}>
              <Icon className="h-4 w-4" />
              {label}
            </span>
          </li>
        )
      })}
    </ul>
  )
}