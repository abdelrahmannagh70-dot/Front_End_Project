import { Link } from 'react-router-dom'
import { BookOpen, ClipboardList, TrendingUp, CalendarClock } from 'lucide-react'
import { useStudent } from '../context/StoreContext'
import { getPendingAssignments, formatDate } from '../utils/lms'
import StatCard from '../components/StatCard'
import CourseCard from '../components/CourseCard'

export default function LMS() {
  const { data } = useStudent()

  if (!data) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Learning Management System</h2>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          No student record is linked to this account.
        </p>
      </div>
    )
  }

  const { courses } = data.lms
  const pending = getPendingAssignments(courses).sort((a, b) => a.due.localeCompare(b.due))
  const avgProgress = Math.round(
    courses.reduce((sum, c) => sum + c.progress, 0) / courses.length
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Learning Management System</h2>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Your courses, assignments and learning content.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Active courses"
          value={courses.length}
          hint="This semester"
          platform="lms"
          icon={BookOpen}
        />
        <StatCard
          label="Pending assignments"
          value={pending.length}
          hint="Waiting for submission"
          platform="lms"
          icon={ClipboardList}
        />
        <StatCard
          label="Average progress"
          value={`${avgProgress}%`}
          hint="Across all courses"
          platform="lms"
          icon={TrendingUp}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">My courses</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </section>

        <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Upcoming deadlines</h3>
          <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">Closest first</p>

          {pending.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              You are all caught up.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {pending.map((a) => (
                <li key={a.id}>
                  <Link
                    to={`/lms/${a.courseId}`}
                    className="block py-3 transition hover:opacity-70"
                  >
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{a.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{a.courseName}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                      <CalendarClock className="h-3.5 w-3.5" />
                      Due {formatDate(a.due)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  )
}