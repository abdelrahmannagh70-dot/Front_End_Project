import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Award,
  BookOpen,
  Download,
  FileText,
  GraduationCap,
  Printer,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useAdmin } from '../../hooks/useAdmin'
import { studentData } from '../../data/studentData'
import { calcGpa, gradePoints } from '../../utils/gpa'
import { downloadTranscriptPdf } from '../../utils/pdfTranscript'
import GradeBadge from '../../components/GradeBadge'
import FormField from '../../components/FormField'
import StatCard from '../../components/StatCard'
import { facultyInput, facultyPrimaryBtn, ghostBtn } from '../../components/admin/formStyles'

function standingFor(gpa, courseCount) {
  if (courseCount === 0) return 'Pending Evaluation'
  if (gpa >= 3.7) return "Dean's Honors List"
  if (gpa >= 2.0) return 'Good Academic Standing'
  return 'Academic Probation'
}

export default function FacultyTranscript() {
  const { user } = useAuth()
  const { state } = useAdmin()
  const [searchParams, setSearchParams] = useSearchParams()

  const students = state.students
  const requestedId = searchParams.get('studentId')
  const defaultId =
    students.find((s) => s.studentId === requestedId)?.studentId ??
    students.find((s) => studentData[s.studentId])?.studentId ??
    students[0]?.studentId ??
    ''

  const [selectedId, setSelectedId] = useState(defaultId)
  const [termFilter, setTermFilter] = useState('All')
  const [notice, setNotice] = useState('')

  const student = students.find((s) => s.studentId === selectedId) ?? null

  const allRows = useMemo(() => {
    if (!student) return []
    const base = studentData[student.studentId]?.sis.transcript ?? []
    const posted = state.grades.filter((g) => g.studentId === student.studentId)
    return [...base, ...posted]
  }, [student, state.grades])

  const terms = useMemo(() => [...new Set(allRows.map((r) => r.term))], [allRows])

  const shownRows = useMemo(() => {
    if (termFilter === 'All') return allRows
    return allRows.filter((r) => r.term === termFilter)
  }, [allRows, termFilter])

  const gpa = calcGpa(shownRows)
  const totalCredits = shownRows.reduce((sum, r) => sum + r.credits, 0)
  const requiredCredits = studentData[student?.studentId]?.sis.creditsTotal ?? 132
  const standing = standingFor(gpa, shownRows.length)
  const [issuedAt] = useState(() =>
    new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  )

  function handleStudentChange(nextId) {
    setSelectedId(nextId)
    setTermFilter('All')
    setNotice('')
    setSearchParams(nextId ? { studentId: nextId } : {})
  }

  function handleDownloadPdf() {
    if (!student) return
    downloadTranscriptPdf({
      student,
      program: student.program,
      rows: shownRows,
      gpa,
      totalCredits,
      requiredCredits,
      standing,
      issuedBy: user.name,
      issuedAt,
    })
    setNotice(`Downloaded Transcript_${student.studentId}.pdf (${shownRows.length} courses).`)
  }

  function handlePrint() {
    window.print()
  }

  if (students.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <FileText className="mx-auto mb-3 h-8 w-8 text-slate-300 dark:text-slate-600" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">No students available</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Student records will appear here once created in SIS.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Transcript PDF Generator
          </h2>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Generate, print, and download official student transcripts from live SIS and posted gradebook records.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handlePrint}
            disabled={!student}
            className={ghostBtn}
          >
            <Printer className="h-4 w-4" />
            Print transcript
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={!student}
            className={facultyPrimaryBtn}
          >
            <Download className="h-4 w-4" />
            Download PDF
          </button>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="no-print rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800"
        >
          {notice}
        </div>
      )}

      <div className="no-print grid gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800 sm:grid-cols-2">
        <FormField label="Select student" htmlFor="tr-student">
          <select
            id="tr-student"
            value={selectedId}
            onChange={(e) => handleStudentChange(e.target.value)}
            className={facultyInput()}
          >
            {students.map((s) => (
              <option key={s.id} value={s.studentId}>
                {s.name} ({s.studentId}) — {s.program}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Term scope" htmlFor="tr-term">
          <select
            id="tr-term"
            value={termFilter}
            onChange={(e) => setTermFilter(e.target.value)}
            className={facultyInput()}
          >
            <option value="All">Complete Academic Record (All Terms)</option>
            {terms.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="no-print grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Cumulative GPA"
          value={gpa.toFixed(2)}
          hint={standing}
          platform="sis"
          icon={Award}
        />
        <StatCard
          label="Credits earned"
          value={totalCredits}
          hint={`of ${requiredCredits} degree credits`}
          platform="lms"
          icon={BookOpen}
        />
        <StatCard
          label="Recorded courses"
          value={shownRows.length}
          hint={termFilter === 'All' ? `${terms.length} academic terms` : termFilter}
          platform="admissions"
          icon={FileText}
        />
      </div>

      {student && (
        <article className="print-only-area overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
          {/* Transcript Document Header */}
          <div className="border-b border-slate-200 bg-slate-900 px-6 py-5 text-white dark:border-slate-800 dark:bg-slate-950">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/30">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold tracking-tight">University Portal</h3>
                  <p className="text-xs uppercase tracking-wider text-slate-300">
                    Official Academic Transcript
                  </p>
                </div>
              </div>
              <div className="text-left text-xs text-slate-300 sm:text-right">
                <p className="font-semibold text-white">Issued: {issuedAt}</p>
                <p>Scope: {termFilter === 'All' ? 'All Terms' : termFilter}</p>
              </div>
            </div>
          </div>

          {/* Student Metadata */}
          <div className="grid gap-4 border-b border-slate-200 bg-slate-50/70 px-6 py-4 text-sm dark:border-slate-800 dark:bg-slate-800/40 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Student Name
              </p>
              <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">{student.name}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Student ID
              </p>
              <p className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-white">
                {student.studentId}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Academic Program
              </p>
              <p className="mt-0.5 font-medium text-slate-800 dark:text-slate-200">
                {student.program}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Standing
              </p>
              <p className="mt-0.5 font-semibold text-lms dark:text-emerald-400">{standing}</p>
            </div>
          </div>

          {/* Course Grade Table */}
          {shownRows.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              No graded courses recorded for {student.name} yet. Publish grades in the Gradebook or
              select another student.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3 font-medium">Code</th>
                    <th className="px-6 py-3 font-medium">Course Title</th>
                    <th className="px-6 py-3 font-medium">Term</th>
                    <th className="px-6 py-3 font-medium">Credits</th>
                    <th className="px-6 py-3 font-medium">Grade</th>
                    <th className="px-6 py-3 text-right font-medium">Grade Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {shownRows.map((row) => (
                    <tr
                      key={`${row.term}-${row.code}`}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-6 py-3 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {row.code}
                      </td>
                      <td className="px-6 py-3 font-medium text-slate-900 dark:text-white">
                        {row.name}
                      </td>
                      <td className="px-6 py-3 text-slate-600 dark:text-slate-300">{row.term}</td>
                      <td className="px-6 py-3 text-slate-600 dark:text-slate-300">
                        {row.credits}
                      </td>
                      <td className="px-6 py-3">
                        <GradeBadge grade={row.grade} />
                      </td>
                      <td className="px-6 py-3 text-right font-mono text-xs text-slate-600 dark:text-slate-300">
                        {typeof gradePoints[row.grade] === 'number'
                          ? gradePoints[row.grade].toFixed(1)
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Transcript Footer */}
          <div className="flex flex-col justify-between gap-4 border-t border-slate-200 bg-slate-50/70 px-6 py-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400 sm:flex-row sm:items-center">
            <p className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-lms" />
              Verified by {user.name} ({user.studentId}) · Source: University Portal SIS
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Total: {totalCredits} credits · GPA {gpa.toFixed(2)} / 4.00
            </p>
          </div>
        </article>
      )}
    </div>
  )
}
