import { useState } from 'react'
import {
  Plus,
  Check,
  User,
  Clock,
  CheckCircle2,
  Lock,
  Hourglass,
  AlertTriangle,
} from 'lucide-react'
import {
  findConflict,
  missingPrerequisites,
  courseLabel,
  parseDays,
} from '../utils/registration'

const MAX_CREDITS = 15
const WEEK = [
  { key: 'sun', label: 'Sun' },
  { key: 'mon', label: 'Mon' },
  { key: 'tue', label: 'Tue' },
  { key: 'wed', label: 'Wed' },
  { key: 'thu', label: 'Thu' },
]

function WeekView({ courses }) {
  return (
    <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Week view
      </p>
      <div className="space-y-1.5">
        {WEEK.map((day) => {
          const items = courses
            .filter((c) => parseDays(c.days).includes(day.key))
            .sort((a, b) => a.time.localeCompare(b.time))
          return (
            <div key={day.key} className="flex items-start gap-2 text-xs">
              <span className="w-8 shrink-0 pt-1 font-semibold text-slate-500 dark:text-slate-400">{day.label}</span>
              <div className="flex flex-1 flex-wrap gap-1">
                {items.length === 0 ? (
                  <span className="pt-1 text-slate-300 dark:text-slate-600">—</span>
                ) : (
                  items.map((c) => (
                    <span
                      key={c.code}
                      className="rounded-md bg-blue-50 px-2 py-1 font-medium text-sis ring-1 ring-blue-100 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-800"
                    >
                      {c.time} · {c.code}
                    </span>
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function RegistrationTab({
  courses,
  registered,
  transcript = [],
  waitlist = [],
  onConfirm,
  onJoinWaitlist,
  onLeaveWaitlist,
}) {
  const [selected, setSelected] = useState(registered)
  const [message, setMessage] = useState('')

  const selectedCourses = courses.filter((c) => selected.includes(c.code))
  const totalCredits = selectedCourses.reduce((sum, c) => sum + c.credits, 0)
  const waitlisted = courses.filter((c) => waitlist.includes(c.code))

  const isSaved =
    selected.length > 0 &&
    selected.length === registered.length &&
    selected.every((code) => registered.includes(code))

  function toggle(course) {
    setMessage('')

    if (selected.includes(course.code)) {
      setSelected(selected.filter((code) => code !== course.code))
      return
    }

    const missing = missingPrerequisites(course, transcript)
    if (missing.length > 0) {
      setMessage(`${course.code} requires ${missing.join(', ')} first.`)
      return
    }

    const clash = findConflict(course, selectedCourses)
    if (clash) {
      setMessage(
        `Schedule conflict: ${course.code} overlaps with ${clash.code} (${clash.days} · ${clash.time}). Remove ${clash.code} first or choose another course.`
      )
      return
    }

    if (totalCredits + course.credits > MAX_CREDITS) {
      setMessage(`You cannot register for more than ${MAX_CREDITS} credit hours.`)
      return
    }

    setSelected([...selected, course.code])
  }

  function handleConfirm() {
    if (selectedCourses.length === 0) {
      setMessage('Select at least one course first.')
      return
    }

    for (const course of selectedCourses) {
      const clash = findConflict(course, selectedCourses)
      if (clash) {
        setMessage(`Schedule conflict between ${course.code} and ${clash.code}. Remove one of them.`)
        return
      }
    }

    setMessage('')
    onConfirm(selected)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-2">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Spring 27 registration</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Choose up to {MAX_CREDITS} credit hours. Prerequisites and schedule conflicts are
            checked automatically.
          </p>
        </div>

        {courses.map((course) => {
          const isSelected = selected.includes(course.code)
          const isFull = course.seats === 0
          const onWaitlist = waitlist.includes(course.code)
          const missing = missingPrerequisites(course, transcript)
          const isLocked = missing.length > 0

          let buttonClass =
            'bg-white text-sis ring-1 ring-sis hover:bg-blue-50 dark:bg-slate-800 dark:text-blue-400 dark:ring-blue-500/70 dark:hover:bg-blue-950/50'
          if (isSelected) buttonClass = 'bg-sis text-white hover:bg-blue-700'
          if (isLocked)
            buttonClass = 'cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'

          return (
            <div
              key={course.code}
              className={`flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between ${
                isSelected ? 'ring-sis dark:ring-blue-500' : 'ring-slate-200 dark:ring-slate-800'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {course.code}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{course.credits} credits</span>
                </div>
                <h4 className="mt-1.5 font-semibold text-slate-900 dark:text-white">{course.name}</h4>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3.5 w-3.5" />
                    {course.instructor}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {course.days} · {course.time}
                  </span>
                  <span>{isFull ? 'No seats left' : `${course.seats} seats left`}</span>
                </div>

                {isLocked && (
                  <p className="mt-2 flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      Locked. Complete first:{' '}
                      {missing.map((code) => courseLabel(code, courses, transcript)).join(', ')}
                    </span>
                  </p>
                )}
                {!isLocked && (course.prerequisites ?? []).length > 0 && (
                  <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
                    Prerequisites met: {course.prerequisites.join(', ')}
                  </p>
                )}
              </div>

              {isLocked ? (
                <button
                  disabled
                  className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium ${buttonClass}`}
                >
                  <Lock className="h-4 w-4" />
                  Locked
                </button>
              ) : isFull ? (
                onWaitlist ? (
                  <button
                    onClick={() => onLeaveWaitlist(course)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700 ring-1 ring-amber-300 transition hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800 dark:hover:bg-amber-950"
                  >
                    <Hourglass className="h-4 w-4" />
                    On waitlist · Leave
                  </button>
                ) : (
                  <button
                    onClick={() => onJoinWaitlist(course)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm font-medium text-amber-700 ring-1 ring-amber-400 transition hover:bg-amber-50 dark:bg-slate-800 dark:text-amber-300 dark:ring-amber-700 dark:hover:bg-amber-950/40"
                  >
                    <Hourglass className="h-4 w-4" />
                    Join waitlist
                  </button>
                )
              ) : (
                <button
                  onClick={() => toggle(course)}
                  className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition ${buttonClass}`}
                >
                  {isSelected ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  {isSelected ? 'Added' : 'Add'}
                </button>
              )}
            </div>
          )
        })}
      </div>

      <aside className="h-fit rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800 lg:sticky lg:top-24">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">My schedule</h3>

        <div className="mt-4">
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="text-slate-600 dark:text-slate-400">Credit hours</span>
            <span className="font-medium text-slate-900 dark:text-white">
              {totalCredits} / {MAX_CREDITS}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-sis transition-all"
              style={{ width: `${(totalCredits / MAX_CREDITS) * 100}%` }}
            />
          </div>
        </div>

        {selectedCourses.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">No courses selected yet.</p>
        ) : (
          <ul className="mt-5 space-y-2">
            {selectedCourses.map((c) => (
              <li key={c.code} className="flex justify-between gap-3 text-sm">
                <span className="text-slate-700 dark:text-slate-300">{c.name}</span>
                <span className="text-slate-500 dark:text-slate-400">{c.credits}</span>
              </li>
            ))}
          </ul>
        )}

        {selectedCourses.length > 0 && <WeekView courses={selectedCourses} />}

        {waitlisted.length > 0 && (
          <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Waitlist
            </p>
            <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
              {waitlisted.map((c) => (
                <li key={c.code} className="flex items-center gap-2">
                  <Hourglass className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  {c.code} — {c.name}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              You will be notified if a seat opens up.
            </p>
          </div>
        )}

        {message && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-800"
          >
            {message}
          </p>
        )}

        {isSaved && (
          <p className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            Registration saved
          </p>
        )}

        <button
          onClick={handleConfirm}
          className="mt-5 w-full rounded-lg bg-sis py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Confirm registration
        </button>
      </aside>
    </div>
  )
}