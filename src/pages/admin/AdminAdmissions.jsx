import { useState } from 'react'
import { Eye, ChevronsRight, Undo2, XCircle, RotateCcw, Trash2, FileCheck2 } from 'lucide-react'
import { useAdmin } from '../../hooks/useAdmin'
import { useStore } from '../../context/StoreContext'
import { collectApplications } from '../../utils/adminStats'
import { STAGES, formatFullDate } from '../../utils/admissions'
import ApplicationTimeline from '../../components/ApplicationTimeline'
import Modal from '../../components/admin/Modal'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import { adminInput, iconBtn } from '../../components/admin/formStyles'

const badge = {
  Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800',
  Submitted: 'bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-800',
  'In progress': 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800',
  Rejected: 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800',
}

const FILTERS = ['All', 'Submitted', 'In progress', 'Completed', 'Rejected']

export default function AdminAdmissions() {
  const { state, actions } = useAdmin()
  const { state: store } = useStore()
  const applications = collectApplications(state, store)

  const [filter, setFilter] = useState('All')
  const [viewId, setViewId] = useState(null)
  const [toDelete, setToDelete] = useState(null)

  const shown = applications.filter((a) => filter === 'All' || a.status === filter)
  const viewing = applications.find((a) => a.id === viewId) ?? null

  const today = () => new Date().toISOString().slice(0, 10)

  function advance(app) {
    const stageDates = [...app.stageDates]
    stageDates[app.done] = today()
    actions.patchApplication(app, { stageDates }, `Advanced to "${STAGES[app.done]}"`)
  }

  function stepBack(app) {
    const stageDates = [...app.stageDates]
    stageDates[app.done - 1] = null
    actions.patchApplication(app, { stageDates }, 'Moved back one step')
  }

  function confirmDelete() {
    actions.patchApplication(toDelete, { deleted: true }, 'Deleted application')
    setToDelete(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Admissions</h2>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Review every application, move it through the stages or reject it. Students see the
          result on their Admissions page.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => {
          const count = f === 'All' ? applications.length : applications.filter((a) => a.status === f).length
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                filter === f
                  ? 'bg-violet-600 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800 dark:hover:bg-slate-800'
              }`}
            >
              {f} <span className="opacity-70">({count})</span>
            </button>
          )
        })}
        <label className="sr-only" htmlFor="adm-filter">
          Filter
        </label>
        <select
          id="adm-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className={`${adminInput()} ml-auto w-40 sm:hidden`}
        >
          {FILTERS.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3 font-medium">Application</th>
              <th className="px-4 py-3 font-medium">Applicant</th>
              <th className="px-4 py-3 font-medium">Program</th>
              <th className="px-4 py-3 font-medium">Progress</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {shown.map((a) => {
              const complete = a.done === STAGES.length
              const canAdvance = !a.rejected && !complete
              const canStepBack = !a.rejected && a.done > 1

              return (
                <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400">{a.id}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">{a.intake}</p>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{a.studentName}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{a.program}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {a.done} / {STAGES.length}
                    <span className="block text-xs text-slate-400 dark:text-slate-500">
                      {complete ? 'Enrolled' : STAGES[a.done]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${badge[a.status]}`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setViewId(a.id)}
                        className={iconBtn}
                        aria-label={`View ${a.id}`}
                        title="View timeline"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => advance(a)}
                        disabled={!canAdvance}
                        className={iconBtn}
                        aria-label={`Advance ${a.id}`}
                        title="Complete next stage"
                      >
                        <ChevronsRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepBack(a)}
                        disabled={!canStepBack}
                        className={iconBtn}
                        aria-label={`Step back ${a.id}`}
                        title="Undo last stage"
                      >
                        <Undo2 className="h-4 w-4" />
                      </button>
                      {a.rejected ? (
                        <button
                          type="button"
                          onClick={() => actions.patchApplication(a, { rejected: false }, 'Reopened application')}
                          className={iconBtn}
                          aria-label={`Reopen ${a.id}`}
                          title="Reopen"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => actions.patchApplication(a, { rejected: true }, 'Rejected application')}
                          disabled={complete}
                          className={`${iconBtn} hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400`}
                          aria-label={`Reject ${a.id}`}
                          title="Reject"
                        >
                          <XCircle className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setToDelete(a)}
                        className={`${iconBtn} hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400`}
                        aria-label={`Delete ${a.id}`}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {shown.length === 0 && (
          <div className="px-4 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            <FileCheck2 className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
            No applications in this view.
          </div>
        )}
      </div>

      {viewing && (
        <Modal
          title={viewing.program}
          description={`${viewing.id} · ${viewing.studentName} · ${viewing.intake}`}
          onClose={() => setViewId(null)}
        >
          {viewing.rejected && (
            <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-800">
              This application is rejected.
            </p>
          )}
          <ApplicationTimeline application={viewing} />
          <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
            Submitted {formatFullDate(viewing.stageDates[0])}
          </p>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete application?"
          message={`${toDelete.id} (${toDelete.studentName}) will be removed from the student's Admissions page too.`}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  )
}
