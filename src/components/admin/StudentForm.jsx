import { useState } from 'react'
import FormField from '../FormField'
import { adminInput, ghostBtn, primaryBtn } from './formStyles'
import { ALL_PROGRAMS, validateStudent } from '../../utils/adminValidation'

export default function StudentForm({ student, students, onSubmit, onCancel }) {
  const editing = Boolean(student)
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({
    name: student?.name ?? '',
    email: student?.email ?? '',
    program: student?.program ?? '',
    password: '',
  })

  function update(field, value) {
    setForm({ ...form, [field]: value })
    if (errors[field]) setErrors({ ...errors, [field]: undefined })
  }

  function handleSubmit(e) {
    e.preventDefault()
    const found = validateStudent(form, students, student?.id ?? null)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    onSubmit({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      program: form.program,
      password: form.password,
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormField label="Full name" htmlFor="s-name" error={errors.name}>
        <input
          id="s-name"
          type="text"
          value={form.name}
          onChange={(e) => update('name', e.target.value)}
          className={adminInput(errors.name)}
        />
      </FormField>

      <FormField label="Email" htmlFor="s-email" error={errors.email}>
        <input
          id="s-email"
          type="email"
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          placeholder="name@uni.edu"
          className={adminInput(errors.email)}
        />
      </FormField>

      <FormField label="Program" htmlFor="s-program" error={errors.program}>
        <select
          id="s-program"
          value={form.program}
          onChange={(e) => update('program', e.target.value)}
          className={adminInput(errors.program)}
        >
          <option value="">Select a program</option>
          {ALL_PROGRAMS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </FormField>

      <FormField
        label={editing ? 'New password' : 'Password'}
        htmlFor="s-password"
        error={errors.password}
        hint={editing ? 'Leave empty to keep the current password.' : 'At least 6 characters.'}
      >
        <input
          id="s-password"
          type="text"
          value={form.password}
          onChange={(e) => update('password', e.target.value)}
          autoComplete="off"
          className={adminInput(errors.password)}
        />
      </FormField>

      <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className={ghostBtn}>
          Cancel
        </button>
        <button type="submit" className={primaryBtn}>
          {editing ? 'Save changes' : 'Add student'}
        </button>
      </div>
    </form>
  )
}
