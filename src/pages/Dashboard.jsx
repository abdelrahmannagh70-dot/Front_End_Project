import { Link } from 'react-router-dom'
import {
  Database,
  BookOpen,
  UserPlus,
  ArrowRight,
  Award,
  ClipboardList,
  BadgeCheck,
  TrendingUp,
  CalendarClock,
  Bell,
  Mail,
  IdCard,
  GraduationCap,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useStudent } from '../context/StoreContext'
import { calcGpa } from '../utils/gpa'
import StatCard from '../components/StatCard'
import GpaChart from '../components/GpaChart'
import ActivityFeed from '../components/ActivityFeed'
import CourseCard from '../components/CourseCard'
import ProgressBar from '../components/ProgressBar'
import { getPendingAssignments, formatDate } from '../utils/lms'

const platforms = [
  {
    name: 'SIS',
    to: '/sis',
    description: 'Student records, registration and grades',
    icon: Database,
    color: 'bg-sis',
  },
  {
    name: 'LMS',
    to: '/lms',
    description: 'Courses, content and assessments',
    icon: BookOpen,
    color: 'bg-lms',
  },
  {
    name: 'Admissions',
    to: '/admissions',
    description: 'Applicants and enrollment',
    icon: UserPlus,
    color: 'bg-admissions',
  },
]

export default function Dashboard() {
  const { user } = useAuth()
  const { data } = useStudent()
  const firstName = user.name.split(' ')[0]

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand text-xl font-bold text-white">
                {user.name.charAt(0)}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome, {firstName}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {user.role} · ID: {user.studentId} · {user.email}
                </p>
              </div>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-brand dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-1 dark:ring-inset dark:ring-indigo-800">
              <GraduationCap className="h-4 w-4" />
              {user.role} Account
            </span>
          </div>
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
            No student academic record is linked to this account. Use Quick Access below to explore available modules.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {platforms.map((p) => (
            <Link
              key={p.name}
              to={p.to}
              className="group rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg dark:bg-slate-900 dark:ring-slate-800"
            >
              <div className={`mb-4 inline-flex rounded-xl p-3 text-white ${p.color}`}>
                <p.icon className="h-6 w-6" />
              </div>
              <h4 className="text-xl font-semibold text-slate-900 dark:text-white">{p.name}</h4>
              <p className="mt-2 text-slate-600 dark:text-slate-400">{p.description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand dark:text-indigo-400">
                Open
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    )
  }

  // Calculated from the merged transcript, so admin-posted grades show up here too.
  const gpa = calcGpa(data.sis.transcript)
  const creditsDone = data.sis.transcript.reduce((sum, c) => sum + c.credits, 0)
  const creditsPercent = Math.round((creditsDone / data.sis.creditsTotal) * 100)
  const pendingAssignments = getPendingAssignments(data.lms.courses).sort((a, b) =>
    a.due.localeCompare(b.due)
  )
  const avgCourseProgress = Math.round(
    data.lms.courses.reduce((sum, c) => sum + c.progress, 0) / data.lms.courses.length
  )
  const latestProgram = data.admissions.applications[0]?.program ?? 'Undergraduate Program'

  return (
    <div className="space-y-8">
      {/* Student Profile Banner & Quick Actions */}
      <section className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-6 text-white shadow-md dark:ring-1 dark:ring-slate-800 sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-indigo-500/25 text-xl font-bold text-indigo-200 ring-1 ring-indigo-400/40">
              {user.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                  Welcome back, {firstName}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-400/30">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {data.admissions.status}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-300">{latestProgram}</p>
              <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <IdCard className="h-3.5 w-3.5 text-indigo-300" />
                  ID: {user.studentId}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-indigo-300" />
                  {user.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-3.5 w-3.5 text-indigo-300" />
                  {creditsDone} / {data.sis.creditsTotal} Credits ({creditsPercent}%)
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 lg:shrink-0">
            <Link
              to="/sis"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20"
            >
              <Database className="h-3.5 w-3.5 text-blue-300" />
              Register Courses
            </Link>
            <Link
              to="/lms"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20"
            >
              <BookOpen className="h-3.5 w-3.5 text-emerald-300" />
              My Courses
            </Link>
            <Link
              to="/admissions"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20"
            >
              <UserPlus className="h-3.5 w-3.5 text-amber-300" />
              Admissions
            </Link>
          </div>
        </div>
      </section>

      {/* Summary Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Cumulative GPA"
          value={gpa.toFixed(2)}
          hint="Out of 4.00"
          platform="sis"
          icon={Award}
        />
        <StatCard
          label="Active courses"
          value={data.lms.courses.length}
          hint="Current semester"
          platform="lms"
          icon={BookOpen}
        />
        <StatCard
          label="Pending assignments"
          value={pendingAssignments.length}
          hint={
            pendingAssignments.length > 0
              ? `Next due ${formatDate(pendingAssignments[0].due)}`
              : 'All caught up'
          }
          platform="admissions"
          icon={ClipboardList}
        />
        <StatCard
          label="Course progress"
          value={`${avgCourseProgress}%`}
          hint="Average across courses"
          platform="lms"
          icon={TrendingUp}
        />
      </div>

      {/* Active Courses + Pending Deadlines */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Active courses</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Your enrolled courses and completion progress
              </p>
            </div>
            <Link
              to="/lms"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline dark:text-indigo-400"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {data.lms.courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </section>

        <aside className="space-y-6">
          {/* Upcoming Deadlines & Pending Assignments */}
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Upcoming deadlines
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Pending assignments</p>
              </div>
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800">
                {pendingAssignments.length} due
              </span>
            </div>

            {pendingAssignments.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No pending assignments. Great job!
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                {pendingAssignments.map((a) => (
                  <li key={a.id}>
                    <Link
                      to={`/lms/${a.courseId}`}
                      className="group block py-3 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-slate-900 group-hover:text-lms dark:text-white dark:group-hover:text-emerald-400">
                          {a.title}
                        </p>
                        <span className="shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400">
                          {a.points} pts
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{a.courseName}</p>
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                        <CalendarClock className="h-3.5 w-3.5" />
                        Due {formatDate(a.due)}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Notifications Summary */}
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-brand dark:text-indigo-400" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">Notifications</h3>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {pendingAssignments.length > 0
                ? `You have ${pendingAssignments.length} pending assignment${
                    pendingAssignments.length > 1 ? 's' : ''
                  } and ${data.admissions.note.toLowerCase()}.`
                : `All assignments submitted. ${data.admissions.note}.`}
            </p>
          </section>
        </aside>
      </div>

      {/* GPA Trend & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">GPA by semester</h3>
              <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">Source: SIS Academic Record</p>
            </div>
            <Link
              to="/sis"
              className="text-xs font-semibold text-sis hover:underline dark:text-blue-400"
            >
              View transcript
            </Link>
          </div>

          <GpaChart data={data.sis.semesters} />

          <div className="mt-6">
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">Degree credits completed</span>
              <span className="text-slate-500 dark:text-slate-400">
                {creditsDone} / {data.sis.creditsTotal} ({creditsPercent}%)
              </span>
            </div>
            <ProgressBar value={creditsPercent} color="bg-sis" />
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Recent activity</h3>
          <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">Across all platforms</p>
          <ActivityFeed items={data.activity} />
        </section>
      </div>

      {/* Platform Quick Access */}
      <section>
        <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Platform access</h3>
        <div className="grid gap-6 md:grid-cols-3">
          {platforms.map((p) => (
            <Link
              key={p.name}
              to={p.to}
              className="group rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 transition hover:-translate-y-1 hover:shadow-lg dark:bg-slate-900 dark:ring-slate-800"
            >
              <div className={`mb-4 inline-flex rounded-xl p-3 text-white ${p.color}`}>
                <p.icon className="h-6 w-6" />
              </div>
              <h4 className="text-xl font-semibold text-slate-900 dark:text-white">{p.name}</h4>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{p.description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand dark:text-indigo-400">
                Open {p.name}
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}