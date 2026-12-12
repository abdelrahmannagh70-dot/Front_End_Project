import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Users,
  Clock,
  BookOpen,
  Armchair,
  ClipboardCheck,
  ArrowRight,
  FileText,
  MapPin,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useAdmin } from '../../hooks/useAdmin'
import { useFaculty } from '../../hooks/useFaculty'
import { timeAgo } from '../../utils/merge'
import StatCard from '../../components/StatCard'

function RosterSyncBanner({ job }) {
  if (!job) {
    return (
      <div className="rounded-xl bg-white px-4 py-3 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800">
        No roster sync has run yet. Rosters update automatically when students register in SIS.
      </div>
    )
  }

  const styles = {
    running: [
      'bg-blue-50 text-blue-800 ring-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:ring-blue-800',
      Loader2,
      'Roster sync in progress (SIS → LMS)...',
    ],
    success: [
      'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800',
      CheckCircle2,
      'Rosters are up to date with SIS.',
    ],
    failed: [
      'bg-red-50 text-red-800 ring-red-200 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-800',
      XCircle,
      'The last roster sync failed. Some students may be missing until the IT administrator retries it.',
    ],
  }
  const [cls, Icon, text] = styles[job.status]

  return (
    <div className={`flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm ring-1 ${cls}`}>
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${job.status === 'running' ? 'animate-spin' : ''}`} />
      <p>
        {text} <span className="opacity-70">Last run {timeAgo(job.createdAt)}.</span>
      </p>
    </div>
  )
}

export default function FacultyCourses() {
  const { user } = useAuth()
  const { state } = useAdmin()
  const { courses, rosterFor } = useFaculty()
  const lastRoster = state.syncJobs.find((j) => j.flow === 'roster')

  const totalEnrolled = courses.reduce((sum, c) => sum + rosterFor(c.code).length, 0)
  const totalOpenSeats = courses.reduce((sum, c) => sum + c.seats, 0)
  const publishedCount = state.grades.filter((g) =>
    courses.some((c) => c.code === g.code)
  ).length

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">My classes</h2>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Class rosters come from SIS and are synchronized to the LMS automatically.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/faculty/transcript"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <FileText className="h-4 w-4 text-sis" />
            Transcripts
          </Link>
          <Link
            to="/faculty/gps"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <MapPin className="h-4 w-4 text-admissions" />
            GPS Simulator
          </Link>
          <Link
            to="/faculty/grades"
            className="inline-flex items-center gap-2 rounded-lg bg-lms px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <ClipboardCheck className="h-4 w-4" />
            Open Gradebook
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Assigned courses"
          value={courses.length}
          hint="Current catalog"
          platform="lms"
          icon={BookOpen}
        />
        <StatCard
          label="Enrolled students"
          value={totalEnrolled}
          hint="Across your sections"
          platform="sis"
          icon={Users}
        />
        <StatCard
          label="Open seats"
          value={totalOpenSeats}
          hint="Remaining capacity"
          platform="sis"
          icon={Armchair}
        />
        <StatCard
          label="Published grades"
          value={publishedCount}
          hint="Synced to SIS"
          platform="lms"
          icon={ClipboardCheck}
        />
      </div>

      <RosterSyncBanner job={lastRoster} />

      {courses.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
          <BookOpen className="mx-auto mb-3 h-8 w-8 text-slate-300 dark:text-slate-600" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No classes assigned</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            No course in the catalog lists {user.name} as the instructor.
          </p>
        </div>
      ) : (
        courses.map((course) => {
          const roster = rosterFor(course.code)
          return (
            <section
              key={course.code}
              className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
            >
              <div className="flex flex-col gap-3 border-b border-slate-100 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {course.code}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {course.credits} credits
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-semibold text-slate-900 dark:text-white">
                    {course.name}
                  </h3>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    {course.days} · {course.time}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2 text-lms ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800">
                    <Users className="h-5 w-5" />
                    <div className="leading-tight">
                      <p className="text-xl font-bold">{roster.length}</p>
                      <p className="text-[11px] font-medium">
                        enrolled · {course.seats} seats left
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/faculty/grades"
                    className="inline-flex items-center gap-1 text-sm font-medium text-lms hover:underline dark:text-emerald-400"
                  >
                    Gradebook
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {roster.length === 0 ? (
                <p className="p-5 text-sm text-slate-500 dark:text-slate-400">
                  No students have registered for this course yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                      <tr>
                        <th className="px-5 py-3 font-medium">Student</th>
                        <th className="px-5 py-3 font-medium">ID</th>
                        <th className="hidden px-5 py-3 font-medium sm:table-cell">Program</th>
                        <th className="px-5 py-3 font-medium">Source</th>
                        <th className="px-5 py-3 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {roster.map((s) => (
                        <tr
                          key={s.id}
                          className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        >
                          <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">
                            {s.name}
                          </td>
                          <td className="px-5 py-3 font-mono text-xs text-slate-600 dark:text-slate-400">
                            {s.studentId}
                          </td>
                          <td className="hidden px-5 py-3 text-slate-600 dark:text-slate-300 sm:table-cell">
                            {s.program}
                          </td>
                          <td className="px-5 py-3">
                            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-sis dark:bg-blue-950/60 dark:text-blue-300">
                              Synced from SIS
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right">
                            <Link
                              to={`/faculty/transcript?studentId=${s.studentId}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-sis hover:underline dark:text-blue-400"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              Transcript
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )
        })
      )}
    </div>
  )
}
