export default function PagePlaceholder({ title, description, icon: Icon, color }) {
  return (
    <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <div className={`mx-auto mb-4 inline-flex rounded-xl p-4 text-white ${color}`}>
        <Icon className="h-8 w-8" />
      </div>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{title}</h2>
      <p className="mt-2 text-slate-600 dark:text-slate-400">{description}</p>
      <p className="mt-6 text-sm text-slate-400 dark:text-slate-500">
        This module will be built in the next steps.
      </p>
    </div>
  )
}