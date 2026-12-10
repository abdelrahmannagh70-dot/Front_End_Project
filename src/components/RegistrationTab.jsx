import { useState } from 'react'
import { Plus, Check, User, Clock, CheckCircle2 } from 'lucide-react'

const MAX_CREDITS = 15

export default function RegistrationTab({ courses, registered, onConfirm }) {
  const [selected, setSelected] = useState(registered)
  const [message, setMessage] = useState('')

  const selectedCourses = courses.filter((c) => selected.includes(c.code))
  const totalCredits = selectedCourses.reduce((sum, c) => sum + c.credits, 0)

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
    setMessage('')
    onConfirm(selected)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-2">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Spring 27 registration</h3>
          <p className="text-sm text-slate-500">
            Choose up to {MAX_CREDITS} credit hours.
          </p>
        </div>

        {courses.map((course) => {
          const isSelected = selected.includes(course.code)
          const isFull = course.seats === 0

          let buttonClass = 'bg-white text-sis ring-1 ring-sis hover:bg-blue-50'
          if (isSelected) buttonClass = 'bg-sis text-white hover:bg-blue-700'
          if (isFull) buttonClass = 'cursor-not-allowed bg-slate-100 text-slate-400'

          return (
            <div
              key={course.code}
              className={`flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 sm:flex-row sm:items-center sm:justify-between ${
                isSelected ? 'ring-sis' : 'ring-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
                    {course.code}
                  </span>
                  <span className="text-xs text-slate-500">{course.credits} credits</span>
                </div>
                <h4 className="mt-1.5 font-semibold text-slate-900">{course.name}</h4>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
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
              </div>

              <button
                onClick={() => toggle(course)}
                disabled={isFull}
                className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition ${buttonClass}`}
              >
                {!isFull && (isSelected ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />)}
                {isFull ? 'Full' : isSelected ? 'Added' : 'Add'}
              </button>
            </div>
          )
        })}
      </div>

      <aside className="h-fit rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 lg:sticky lg:top-24">
        <h3 className="text-lg font-semibold text-slate-900">My schedule</h3>

        <div className="mt-4">
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="text-slate-600">Credit hours</span>
            <span className="font-medium text-slate-900">
              {totalCredits} / {MAX_CREDITS}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-sis transition-all"
              style={{ width: `${(totalCredits / MAX_CREDITS) * 100}%` }}
            />
          </div>
        </div>

        {selectedCourses.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500">No courses selected yet.</p>
        ) : (
          <ul className="mt-5 space-y-2">
            {selectedCourses.map((c) => (
              <li key={c.code} className="flex justify-between gap-3 text-sm">
                <span className="text-slate-700">{c.name}</span>
                <span className="text-slate-500">{c.credits}</span>
              </li>
            ))}
          </ul>
        )}

        {message && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200"
          >
            {message}
          </p>
        )}

        {isSaved && (
          <p className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 ring-1 ring-emerald-200">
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