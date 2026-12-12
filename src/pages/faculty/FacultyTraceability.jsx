import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Clock,
  CircleDashed,
  AlertOctagon,
  ListChecks,
  Download,
  RotateCcw,
  Eye,
} from 'lucide-react'
import { INITIAL_REQUIREMENTS } from '../../data/traceabilityData'
import StatCard from '../../components/StatCard'
import ProgressBar from '../../components/ProgressBar'
import Modal from '../../components/admin/Modal'
import FormField from '../../components/FormField'
import { facultyInput, facultyPrimaryBtn, ghostBtn, iconBtn } from '../../components/admin/formStyles'

const STORAGE_KEY = 'uni-portal-traceability'

const MODULE_STYLES = {
  SIS: 'bg-blue-50 text-sis ring-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-800',
  LMS: 'bg-emerald-50 text-lms ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800',
  Admissions: 'bg-amber-50 text-admissions ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800',
  Faculty: 'bg-teal-50 text-teal-700 ring-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:ring-teal-800',
  Admin: 'bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:ring-violet-800',
  Security: 'bg-indigo-50 text-brand ring-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-800',
}

const PRIORITY_STYLES = {
  High: 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800',
  Medium: 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800',
  Low: 'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
}

const STATUS_META = {
  Verified: {
    icon: CheckCircle2,
    cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800',
  },
  'In Progress': {
    icon: Clock,
    cls: 'bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-800',
  },
  Pending: {
    icon: CircleDashed,
    cls: 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800',
  },
  Blocked: {
    icon: AlertOctagon,
    cls: 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800',
  },
}

const PRIORITY_RANK = { High: 3, Medium: 2, Low: 1 }

function loadRequirements() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : INITIAL_REQUIREMENTS
  } catch {
    return INITIAL_REQUIREMENTS
  }
}

export default function FacultyTraceability() {
  const [rows, setRows] = useState(loadRequirements)
  const [query, setQuery] = useState('')
  const [moduleFilter, setModuleFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortKey, setSortKey] = useState('id')
  const [sortDir, setSortDir] = useState('asc')
  const [inspecting, setInspecting] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rows))
    } catch {
      // Ignore storage error
    }
  }, [rows])

  const counts = useMemo(() => {
    return {
      total: rows.length,
      verified: rows.filter((r) => r.status === 'Verified').length,
      inProgress: rows.filter((r) => r.status === 'In Progress').length,
      attention: rows.filter((r) => r.status === 'Pending' || r.status === 'Blocked').length,
    }
  }, [rows])

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = rows.filter((r) => {
      const matchesQuery =
        q === '' ||
        r.id.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.testCaseId.toLowerCase().includes(q) ||
        r.component.toLowerCase().includes(q)

      const matchesModule = moduleFilter === 'All' || r.module === moduleFilter
      const matchesPriority = priorityFilter === 'All' || r.priority === priorityFilter
      const matchesStatus = statusFilter === 'All' || r.status === statusFilter

      return matchesQuery && matchesModule && matchesPriority && matchesStatus
    })

    return [...filtered].sort((a, b) => {
      let cmp = 0
      if (sortKey === 'coverage') {
        cmp = a.coverage - b.coverage
      } else if (sortKey === 'priority') {
        cmp = (PRIORITY_RANK[a.priority] ?? 0) - (PRIORITY_RANK[b.priority] ?? 0)
      } else {
        cmp = String(a[sortKey]).localeCompare(String(b[sortKey]))
      }
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [rows, query, moduleFilter, priorityFilter, statusFilter, sortKey, sortDir])

  function handleSort(key) {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  function renderSortIcon(key) {
    if (sortKey !== key) return <ArrowUpDown className="h-3.5 w-3.5 opacity-40" />
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-lms" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-lms" />
    )
  }

  function handleSaveModal(e) {
    e.preventDefault()
    if (!inspecting) return
    setRows((prev) => prev.map((r) => (r.id === inspecting.id ? inspecting : r)))
    setInspecting(null)
  }

  function handleExportCsv() {
    const header = ['ID', 'Title', 'Module', 'Priority', 'Test Case', 'Component', 'Coverage %', 'Status']
    const lines = filteredAndSorted.map((r) =>
      [r.id, r.title, r.module, r.priority, r.testCaseId, r.component, r.coverage, r.status]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',')
    )
    const csv = [header.join(','), ...lines].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'requirements-traceability-matrix.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Requirements Traceability Matrix
          </h2>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Track university portal requirements, source components, test cases, and verification status.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRows(INITIAL_REQUIREMENTS)}
            className={ghostBtn}
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
          <button type="button" onClick={handleExportCsv} className={facultyPrimaryBtn}>
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total requirements"
          value={counts.total}
          hint="Across 6 modules"
          platform="sis"
          icon={ListChecks}
        />
        <StatCard
          label="Verified"
          value={counts.verified}
          hint={`${Math.round((counts.verified / Math.max(counts.total, 1)) * 100)}% complete`}
          platform="lms"
          icon={CheckCircle2}
        />
        <StatCard
          label="In progress"
          value={counts.inProgress}
          hint="Active verification"
          platform="sis"
          icon={Clock}
        />
        <StatCard
          label="Pending / Blocked"
          value={counts.attention}
          hint="Needs follow-up"
          platform="admissions"
          icon={AlertOctagon}
        />
      </div>

      {/* Filters & Search */}
      <div className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ID, requirement, test case, component..."
            aria-label="Search traceability matrix"
            className={`${facultyInput()} pl-10`}
          />
        </div>

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          aria-label="Filter by module"
          className={facultyInput()}
        >
          <option value="All">All modules</option>
          {Object.keys(MODULE_STYLES).map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          aria-label="Filter by priority"
          className={facultyInput()}
        >
          <option value="All">All priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className={facultyInput()}
        >
          <option value="All">All statuses</option>
          {Object.keys(STATUS_META).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Traceability Table */}
      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
            <tr>
              {[
                { key: 'id', label: 'Req ID' },
                { key: 'title', label: 'Requirement' },
                { key: 'module', label: 'Module' },
                { key: 'priority', label: 'Priority' },
                { key: 'testCaseId', label: 'Test Case' },
                { key: 'coverage', label: 'Coverage' },
                { key: 'status', label: 'Status' },
              ].map((col) => (
                <th key={col.key} className="px-4 py-3 font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort(col.key)}
                    className="inline-flex items-center gap-1.5 transition hover:text-slate-900 dark:hover:text-white"
                  >
                    {col.label}
                    {renderSortIcon(col.key)}
                  </button>
                </th>
              ))}
              <th className="px-4 py-3 text-right font-medium">Inspect</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredAndSorted.map((row) => {
              const statusMeta = STATUS_META[row.status]
              const StatusIcon = statusMeta.icon
              return (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {row.id}
                  </td>
                  <td className="max-w-xs px-4 py-3">
                    <p className="font-medium text-slate-900 dark:text-white">{row.title}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      {row.component}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                        MODULE_STYLES[row.module]
                      }`}
                    >
                      {row.module}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                        PRIORITY_STYLES[row.priority]
                      }`}
                    >
                      {row.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                    {row.testCaseId}
                  </td>
                  <td className="w-32 px-4 py-3">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {row.coverage}%
                      </span>
                    </div>
                    <ProgressBar
                      value={row.coverage}
                      color={row.status === 'Blocked' ? 'bg-red-500' : 'bg-lms'}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusMeta.cls}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      {row.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setInspecting({ ...row })}
                      className={iconBtn}
                      aria-label={`Inspect ${row.id}`}
                      title="View & update traceability"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {filteredAndSorted.length === 0 && (
          <div className="px-4 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            <ListChecks className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
            No requirements match your search or filter criteria.
          </div>
        )}
      </div>

      <p className="text-sm text-slate-500 dark:text-slate-400">
        Showing {filteredAndSorted.length} of {rows.length} requirements
      </p>

      {inspecting && (
        <Modal
          title={`${inspecting.id} — ${inspecting.title}`}
          description={`${inspecting.module} · Owner: ${inspecting.owner}`}
          onClose={() => setInspecting(null)}
        >
          <form onSubmit={handleSaveModal} className="space-y-4">
            <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:ring-slate-700">
              {inspecting.description}
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                <span className="text-slate-500 dark:text-slate-400">Linked Component</span>
                <p className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-white">
                  {inspecting.component}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                <span className="text-slate-500 dark:text-slate-400">Test Case</span>
                <p className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-white">
                  {inspecting.testCaseId}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Verification Status" htmlFor="rtm-status">
                <select
                  id="rtm-status"
                  value={inspecting.status}
                  onChange={(e) => setInspecting({ ...inspecting, status: e.target.value })}
                  className={facultyInput()}
                >
                  {Object.keys(STATUS_META).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Coverage (%)" htmlFor="rtm-cov">
                <input
                  id="rtm-cov"
                  type="number"
                  min="0"
                  max="100"
                  value={inspecting.coverage}
                  onChange={(e) =>
                    setInspecting({
                      ...inspecting,
                      coverage: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                    })
                  }
                  className={facultyInput()}
                />
              </FormField>
            </div>

            <FormField label="Verification Notes" htmlFor="rtm-notes">
              <textarea
                id="rtm-notes"
                rows={3}
                value={inspecting.notes}
                onChange={(e) => setInspecting({ ...inspecting, notes: e.target.value })}
                className={facultyInput()}
              />
            </FormField>

            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setInspecting(null)} className={ghostBtn}>
                Cancel
              </button>
              <button type="submit" className={facultyPrimaryBtn}>
                Save changes
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
