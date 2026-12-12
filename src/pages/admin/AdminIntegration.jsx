import { useEffect, useState } from 'react'
import {
  RefreshCw,
  RotateCcw,
  Trash2,
  CheckCircle2,
  XCircle,
  Loader2,
  Play,
  ArrowRight,
} from 'lucide-react'
import { useAdmin } from '../../hooks/useAdmin'
import { platformMeta } from '../../data/platforms'
import { SYNC_FLOWS } from '../../utils/sync'
import { timeAgo } from '../../utils/merge'
import SyncDiagram from '../../components/admin/SyncDiagram'
import { ghostBtn, primaryBtn } from '../../components/admin/formStyles'

const STATUS = {
  running: {
    label: 'Running',
    icon: Loader2,
    spin: true,
    cls: 'bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-800',
  },
  success: {
    label: 'Success',
    icon: CheckCircle2,
    cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800',
  },
  failed: {
    label: 'Failed',
    icon: XCircle,
    cls: 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800',
  },
}

function StatusBadge({ status }) {
  const s = STATUS[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${s.cls}`}
    >
      <s.icon className={`h-3.5 w-3.5 ${s.spin ? 'animate-spin' : ''}`} />
      {s.label}
    </span>
  )
}

function PlatformPill({ id }) {
  const meta = platformMeta[id]
  return (
    <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${meta.soft}`}>
      {meta.name}
    </span>
  )
}

export default function AdminIntegration() {
  const { state, actions } = useAdmin()
  const [filter, setFilter] = useState('all') // all | failed
  const [forceFail, setForceFail] = useState(false)
  const [, setTick] = useState(0)

  // Re-render every 15 seconds so "x min ago" stays fresh.
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 15000)
    return () => clearInterval(id)
  }, [])

  const jobs = state.syncJobs
  const counts = {
    total: jobs.length,
    success: jobs.filter((j) => j.status === 'success').length,
    failed: jobs.filter((j) => j.status === 'failed').length,
    running: jobs.filter((j) => j.status === 'running').length,
  }
  const finished = counts.success + counts.failed
  const rate = finished === 0 ? '—' : `${Math.round((counts.success / finished) * 100)}%`
  const visible = filter === 'failed' ? jobs.filter((j) => j.status === 'failed') : jobs

  const stats = [
    { label: 'Total jobs', value: counts.total, cls: 'text-slate-900 dark:text-white' },
    { label: 'Success rate', value: rate, cls: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Failed', value: counts.failed, cls: 'text-red-600 dark:text-red-400' },
    { label: 'Running', value: counts.running, cls: 'text-blue-600 dark:text-blue-400' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Integration Hub</h2>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Monitor the data flowing between SIS, LMS and Admissions, and retry failed jobs.
          </p>
        </div>
        <button
          type="button"
          onClick={actions.clearSyncJobs}
          disabled={jobs.length === 0}
          className={`${ghostBtn} disabled:opacity-50`}
        >
          <Trash2 className="h-4 w-4" />
          Clear history
        </button>
      </div>

      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <SyncDiagram jobs={jobs} />
        <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
          Animated lines show a sync in progress. A red badge means failed jobs are waiting for
          a retry.
        </p>
      </section>

      <div className="grid gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
            <p className={`mt-1 text-3xl font-bold ${s.cls}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Run a sync manually</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Jobs are also created automatically when students register, grades are posted and
          applications are reviewed.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {Object.entries(SYNC_FLOWS).map(([flow, def]) => (
            <button
              key={flow}
              type="button"
              onClick={() => actions.runSync(flow, 'Manual run', { forceFail })}
              className={ghostBtn}
            >
              <Play className="h-4 w-4" />
              {def.label}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                ({platformMeta[def.source].name} → {platformMeta[def.target].name})
              </span>
            </button>
          ))}
        </div>
        <label className="mt-4 flex w-fit cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={forceFail}
            onChange={(e) => setForceFail(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-violet-600 dark:border-slate-700"
          />
          Force these manual runs to fail (to demonstrate error handling)
        </label>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Sync jobs</h3>
          <div className="flex rounded-lg bg-slate-100 p-1 text-sm dark:bg-slate-800">
            {[
              { id: 'all', label: 'All' },
              { id: 'failed', label: `Failed (${counts.failed})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-md px-3 py-1 font-medium transition ${
                  filter === f.id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            <RefreshCw className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
            {filter === 'failed'
              ? 'No failed jobs. Everything is in sync.'
              : 'No sync jobs yet. Register a course as a student or run a sync above.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="pb-2 font-semibold">Flow</th>
                  <th className="pb-2 font-semibold">Details</th>
                  <th className="pb-2 font-semibold">Status</th>
                  <th className="pb-2 font-semibold">Tries</th>
                  <th className="pb-2 font-semibold">Started</th>
                  <th className="pb-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visible.map((job) => (
                  <tr key={job.id} className="align-top">
                    <td className="py-3 pr-3">
                      <p className="font-medium text-slate-900 dark:text-white">{job.label}</p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <PlatformPill id={job.source} />
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                        <PlatformPill id={job.target} />
                      </div>
                    </td>
                    <td className="max-w-xs py-3 pr-3 text-slate-600 dark:text-slate-300">
                      <p className="break-words">{job.detail}</p>
                      {job.error && (
                        <p className="mt-1 break-words text-xs text-red-600 dark:text-red-400">{job.error}</p>
                      )}
                    </td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="py-3 pr-3 text-slate-600 dark:text-slate-300">{job.attempts}</td>
                    <td className="whitespace-nowrap py-3 pr-3 text-slate-500 dark:text-slate-400">
                      {timeAgo(job.createdAt)}
                    </td>
                    <td className="py-3 text-right">
                      {job.status === 'failed' && (
                        <button
                          type="button"
                          onClick={() => actions.retrySync(job)}
                          className={`${primaryBtn} !px-3 !py-1.5`}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Retry
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}