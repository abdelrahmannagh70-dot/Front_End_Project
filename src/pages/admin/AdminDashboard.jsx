import { Link } from 'react-router-dom'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { Users, BookMarked, FileCheck2, Armchair, ArrowRight } from 'lucide-react'
import { useAdmin } from '../../hooks/useAdmin'
import { useTheme } from '../../hooks/useTheme'
import { useStore } from '../../context/StoreContext'
import { applicationsByStage, collectApplications, countRegistrations } from '../../utils/adminStats'
import { timeAgo } from '../../utils/merge'
import StatCard from '../../components/StatCard'
import ActivityFeed from '../../components/ActivityFeed'

function Chart({ data, xKey, color }) {
  const { isDark } = useTheme()
  const gridColor = isDark ? '#1e293b' : '#e2e8f0'
  const tickColor = isDark ? '#94a3b8' : '#64748b'

  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: tickColor }} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(30, 41, 59, 0.5)' : '#f1f5f9' }}
            contentStyle={{
              backgroundColor: isDark ? '#0f172a' : '#ffffff',
              borderColor: isDark ? '#1e293b' : '#e2e8f0',
              borderRadius: '0.75rem',
              color: isDark ? '#f8fafc' : '#0f172a',
            }}
            labelStyle={{ color: isDark ? '#cbd5e1' : '#334155', fontWeight: 600 }}
          />
          <Bar dataKey="count" fill={color} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default function AdminDashboard() {
  const { state } = useAdmin()
  const { state: store } = useStore()

  const applications = collectApplications(state, store)
  const registrations = countRegistrations(store)

  const activeStudents = state.students.filter((s) => s.status === 'Active').length
  const openSeats = state.catalog.reduce((sum, c) => sum + c.seats, 0)
  const needReview = applications.filter((a) => a.status === 'Submitted').length

  const registrationData = state.catalog.map((c) => ({
    course: c.code,
    count: registrations[c.code] ?? 0,
  }))

  const recent = state.log.slice(0, 5).map((e) => ({
    id: e.id,
    platform: e.platform,
    title: e.title,
    time: `${timeAgo(e.createdAt)} · by ${e.actor}`,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Admin overview</h2>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          One place to manage SIS, LMS-facing courses and Admissions.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Students"
          value={state.students.length}
          hint={`${activeStudents} active`}
          platform="sis"
          icon={Users}
        />
        <StatCard
          label="Courses in catalog"
          value={state.catalog.length}
          hint="Open for registration"
          platform="lms"
          icon={BookMarked}
        />
        <StatCard
          label="Open seats"
          value={openSeats}
          hint="Across the catalog"
          platform="sis"
          icon={Armchair}
        />
        <StatCard
          label="Applications"
          value={applications.length}
          hint={`${needReview} waiting for review`}
          platform="admissions"
          icon={FileCheck2}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Applications by stage</h3>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">Rejected applications are not counted</p>
          <Chart data={applicationsByStage(applications)} xKey="stage" color="#d97706" />
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Registrations per course</h3>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">Students who confirmed registration</p>
          {registrationData.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">No courses in the catalog.</p>
          ) : (
            <Chart data={registrationData} xKey="course" color="#2563eb" />
          )}
        </section>
      </div>

      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Recent admin activity</h3>
          <Link
            to="/admin/activity"
            className="inline-flex items-center gap-1 text-sm font-medium text-violet-600 hover:underline dark:text-violet-400"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">No admin actions yet.</p>
        ) : (
          <ActivityFeed items={recent} />
        )}
      </section>
    </div>
  )
}
