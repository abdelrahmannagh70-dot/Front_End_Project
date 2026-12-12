import { platformMeta } from '../data/platforms'

export default function StatCard({ label, value, hint, platform, icon: Icon }) {
  const meta = platformMeta[platform]

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <div className="flex items-start justify-between">
        <div className={`rounded-xl p-2.5 text-white ${meta.bg}`}>
          <Icon className="h-5 w-5" />
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${meta.soft}`}>
          {meta.name}
        </span>
      </div>

      <p className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">{label}</p>
      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
    </div>
  )
}