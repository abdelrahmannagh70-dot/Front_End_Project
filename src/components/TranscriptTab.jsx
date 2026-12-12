import { useState } from 'react'
import { Search } from 'lucide-react'
import GradeBadge from './GradeBadge'
import { calcGpa } from '../utils/gpa'

export default function TranscriptTab({ transcript }) {
  const [term, setTerm] = useState('All')
  const [query, setQuery] = useState('')

  const terms = [...new Set(transcript.map((c) => c.term))]

  const filtered = transcript.filter((c) => {
    const q = query.trim().toLowerCase()
    const matchesTerm = term === 'All' || c.term === term
    const matchesQuery =
      q === '' ||
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q)

    return matchesTerm && matchesQuery
  })

  const shownCredits = filtered.reduce((sum, c) => sum + c.credits, 0)
  const shownGpa = calcGpa(filtered)

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by course name or code..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none focus:border-sis focus:ring-2 focus:ring-sis/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400"
          />
        </div>

        <select
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-sis focus:ring-2 focus:ring-sis/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        >
          <option value="All">All terms</option>
          {terms.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3 font-medium">Code</th>
              <th className="px-4 py-3 font-medium">Course</th>
              <th className="px-4 py-3 font-medium">Term</th>
              <th className="px-4 py-3 font-medium">Credits</th>
              <th className="px-4 py-3 font-medium">Grade</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((c) => (
              <tr key={`${c.term}-${c.code}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td className="px-4 py-3 font-mono text-xs text-slate-500 dark:text-slate-400">{c.code}</td>
                <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{c.name}</td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{c.term}</td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{c.credits}</td>
                <td className="px-4 py-3">
                  <GradeBadge grade={c.grade} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No courses match your search.
          </p>
        )}
      </div>

      {filtered.length > 0 && (
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Showing <span className="font-medium text-slate-900 dark:text-white">{filtered.length}</span> courses ·{' '}
          <span className="font-medium text-slate-900 dark:text-white">{shownCredits}</span> credits · GPA of
          shown courses{' '}
          <span className="font-medium text-slate-900 dark:text-white">{shownGpa.toFixed(2)}</span>
        </p>
      )}
    </div>
  )
}