import { platformMeta } from '../data/platforms'

export default function ActivityFeed({ items }) {
  return (
    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
      {items.map((item) => {
        const meta = platformMeta[item.platform]

        return (
          <li key={item.id} className="flex items-start gap-3 py-3">
            <div className={`mt-0.5 rounded-lg p-2 text-white ${meta.bg}`}>
              <meta.icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-900 dark:text-white">{item.title}</p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {meta.name} · {item.time}
              </p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}