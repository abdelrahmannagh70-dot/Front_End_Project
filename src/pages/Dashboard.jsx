import { Link } from 'react-router-dom'
import {
  Database,
  BookOpen,
  UserPlus,
  ArrowRight,
  Award,
  ClipboardList,
  BadgeCheck,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getStudentData } from '../data/studentData'
import StatCard from '../components/StatCard'
import GpaChart from '../components/GpaChart'
import ActivityFeed from '../components/ActivityFeed'
import { getPendingAssignments } from '../utils/lms'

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
  const data = getStudentData(user.studentId)
  const firstName = user.name.split(' ')[0]

  if (!data) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200">
        <h2 className="text-2xl font-bold text-slate-900">Welcome, {firstName}</h2>
        <p className="mt-2 text-slate-600">
          No student record is linked to this account.
        </p>
      </div>
    )
  }

  const creditsPercent = Math.round((data.sis.creditsDone / data.sis.creditsTotal) * 100)

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Welcome back, {firstName}</h2>
        <p className="mt-1 text-slate-600">
          One connected ecosystem for your whole student journey.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Cumulative GPA"
          value={data.sis.gpa.toFixed(2)}
          hint="Out of 4.00"
          platform="sis"
          icon={Award}
        />
        <StatCard
          label="Active courses"
          value={data.lms.courses.length}
          hint="This semester"
          platform="lms"
          icon={BookOpen}
        />
        <StatCard
          label="Pending assignments"
          value={getPendingAssignments(data.lms.courses).length}
          hint="Due soon"
          platform="lms"
          icon={ClipboardList}
        />
        <StatCard
          label="Enrollment status"
          value={data.admissions.status}
          hint={data.admissions.note}
          platform="admissions"
          icon={BadgeCheck}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
          <h3 className="text-lg font-semibold text-slate-900">GPA by semester</h3>
          <p className="mb-4 text-sm text-slate-500">Source: SIS</p>

          <GpaChart data={data.sis.semesters} />

          <div className="mt-6">
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-medium text-slate-700">Credits completed</span>
              <span className="text-slate-500">
                {data.sis.creditsDone} / {data.sis.creditsTotal} ({creditsPercent}%)
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-sis"
                style={{ width: `${creditsPercent}%` }}
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Recent activity</h3>
          <p className="mb-2 text-sm text-slate-500">Across all platforms</p>
          <ActivityFeed items={data.activity} />
        </section>
      </div>

      <section>
        <h3 className="mb-4 text-lg font-semibold text-slate-900">Quick access</h3>
        <div className="grid gap-6 md:grid-cols-3">
          {platforms.map((p) => (
            <Link
              key={p.name}
              to={p.to}
              className="group rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className={`mb-4 inline-flex rounded-xl p-3 text-white ${p.color}`}>
                <p.icon className="h-6 w-6" />
              </div>
              <h4 className="text-xl font-semibold text-slate-900">{p.name}</h4>
              <p className="mt-2 text-slate-600">{p.description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand">
                Open
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}