import { useState } from 'react'
import FormField from '../FormField'
import { adminInput, ghostBtn, primaryBtn } from './formStyles'
import { validateCourse } from '../../utils/adminValidation'

export default function CourseForm({ course, courses, onSubmit, onCancel }) {
  const editing = Boolean(course)
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({
    code: course?.code ?? '',
    name: course?.name ?? '',
    credits: course?.credits ?? 3,
    instructor: course?.instructor ?? '',
    days: course?.days ?? '',
    time: course?.time ?? '',
    seats: course?.seats ?? 20,
    prerequisites: (course?.prerequisites ?? []).join(', '),
  })

  function update(field, value) {
    setForm({ ...form, [field]: value })
    if (errors[field]) setErrors({ ...errors, [field]: undefined })
  }

  function handleSubmit(e) {
    e.preventDefault()
    const found = validateCourse(form, courses, course?.code ?? null)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    onSubmit({
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      credits: Number(form.credits),
      instructor: form.instructor.trim(),
      days: form.days.trim(),
      time: form.time.trim(),
      seats: Number(form.seats),
      prerequisites: form.prerequisites
        .split(',')
        .map((p) => p.trim().toUpperCase())
        .filter(Boolean),
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Code" htmlFor="c-code" error={errors.code}>
          <input
            id="c-code"
            type="text"
            value={form.code}
            onChange={(e) => update('code', e.target.value)}
            placeholder="CS410"
            className={adminInput(errors.code)}
          />
        </FormField>
        <div className="sm:col-span-2">
          <FormField label="Course name" htmlFor="c-name" error={errors.name}>
            <input
              id="c-name"
              type="text"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              className={adminInput(errors.name)}
            />
          </FormField>
        </div>
      </div>

      <FormField label="Instructor" htmlFor="c-instructor" error={errors.instructor}>
        <input
          id="c-instructor"
          type="text"
          value={form.instructor}
          onChange={(e) => update('instructor', e.target.value)}
          placeholder="Dr. Name Surname"
          className={adminInput(errors.instructor)}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Days" htmlFor="c-days" error={errors.days}>
          <input
            id="c-days"
            type="text"
            value={form.days}
            onChange={(e) => update('days', e.target.value)}
            placeholder="Sun / Tue"
            className={adminInput(errors.days)}
          />
        </FormField>
        <FormField label="Time" htmlFor="c-time" error={errors.time}>
          <input
            id="c-time"
            type="text"
            value={form.time}
            onChange={(e) => update('time', e.target.value)}
            placeholder="10:00"
            className={adminInput(errors.time)}
          />
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Credit hours" htmlFor="c-credits" error={errors.credits}>
          <input
            id="c-credits"
            type="number"
            min="1"
            max="6"
            value={form.credits}
            onChange={(e) => update('credits', e.target.value)}
            className={adminInput(errors.credits)}
          />
        </FormField>
        <FormField label="Seats available" htmlFor="c-seats" error={errors.seats}>
          <input
            id="c-seats"
            type="number"
            min="0"
            value={form.seats}
            onChange={(e) => update('seats', e.target.value)}
            className={adminInput(errors.seats)}
          />
        </FormField>
      </div>

      <FormField
        label="Prerequisites"
        htmlFor="c-prereq"
        hint="Course codes separated by commas, like CS201, MATH201. Leave empty if none."
      >
        <input
          id="c-prereq"
          type="text"
          value={form.prerequisites}
          onChange={(e) => update('prerequisites', e.target.value)}
          placeholder="CS201, MATH201"
          className={adminInput()}
        />
      </FormField>

      <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className={ghostBtn}>
          Cancel
        </button>
        <button type="submit" className={primaryBtn}>
          {editing ? 'Save changes' : 'Add course'}
        </button>
      </div>
    </form>
  )
}
