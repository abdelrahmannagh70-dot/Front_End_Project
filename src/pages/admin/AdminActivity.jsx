import { useState } from 'react'
import { History, Trash2, RotateCcw } from 'lucide-react'
import { useAdmin } from '../../hooks/useAdmin'
import { timeAgo } from '../../utils/merge'
import ActivityFeed from '../../components/ActivityFeed'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import { ghostBtn } from '../../components/admin/formStyles'

export default function AdminActivity() {
  const { state, actions } = useAdmin()
  const [confirmReset, setConfirmReset] = useState(false)

  const items = state.log.map((e) => ({
    id: e.id,
    platform: e.platform,
    title: e.title,
    time: `${timeAgo(e.createdAt)} · by ${e.actor}`,
  }))

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Activity log</h2>
          <p className="mt-1 text-slate-600 dark:text-slate-400">Every change made from the admin console.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={actions.clearLog}
            disabled={items.length === 0}
            className={`${ghostBtn} disabled:opacity-50`}
          >
            <Trash2 className="h-4 w-4" />
            Clear log
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset demo data
          </button>
        </div>
      </div>

      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        {items.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            <History className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
            Nothing here yet. Actions you take will be listed.
          </div>
        ) : (
          <ActivityFeed items={items} />
        )}
      </section>

      {confirmReset && (
        <ConfirmDialog
          title="Reset demo data?"
          message="Students, courses, grades and application decisions made in the admin console will return to the original demo data. Student-side actions (like registrations) are not affected."
          confirmLabel="Reset"
          onConfirm={() => {
            actions.resetData()
            setConfirmReset(false)
          }}
          onCancel={() => setConfirmReset(false)}
        />
      )}
    </div>
  )
}
