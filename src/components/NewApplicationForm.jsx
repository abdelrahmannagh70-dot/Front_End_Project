import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Send } from 'lucide-react'
import FormField from './FormField'
import {
  PROGRAMS,
  INTAKES,
  formatFullDate,
  validateStep,
  createApplication,
} from '../utils/admissions'

const stepTitles = ['Personal info', 'Program', 'Review']
const TODAY = new Date().toISOString().slice(0, 10)

const baseInput =
  'w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400'

function inputClass(error) {
  return `${baseInput} ${
    error
      ? 'border-red-400 focus:border-red-500 focus:ring-red-200 dark:border-red-500/70 dark:focus:ring-red-500/20'
      : 'border-slate-300 focus:border-admissions focus:ring-admissions/20 dark:border-slate-700'
  }`
}

export default function NewApplicationForm({ user, onSubmit, onCancel }) {
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({
    fullName: user.name,
    phone: '',
    birthDate: '',
    city: '',
    program: '',
    intake: '',
    studyMode: 'Full-time',
    statement: '',
    agree: false,
  })

  const isLast = step === stepTitles.length - 1

  function update(field, value) {
    setForm({ ...form, [field]: value })
    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined })
    }
  }

  function handleBack() {
    setErrors({})
    setStep(step - 1)
  }

  function handleSubmit(e) {
    e.preventDefault()

    const found = validateStep(step, form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    if (isLast) {
      onSubmit(createApplication(form))
    } else {
      setStep(step + 1)
    }
  }

  const summary = [
    ['Full name', form.fullName],
    ['Mobile', form.phone],
    ['Date of birth', form.birthDate ? formatFullDate(form.birthDate) : ''],
    ['City', form.city],
    ['Program', form.program],
    ['Intake', form.intake],
    ['Study mode', form.studyMode],
  ]

  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">New application</h3>
      <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">Apply for a postgraduate program.</p>

      <ol className="mb-8 flex items-center gap-2">
        {stepTitles.map((title, i) => (
          <li key={title} className="flex flex-1 items-center gap-2 last:flex-none">
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                i < step
                  ? 'bg-admissions text-white'
                  : i === step
                    ? 'bg-white text-admissions ring-2 ring-admissions dark:bg-slate-900 dark:text-amber-400'
                    : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
              }`}
            >
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span
              className={`hidden text-sm sm:block ${
                i === step ? 'font-medium text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {title}
            </span>
            {i < stepTitles.length - 1 && <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />}
          </li>
        ))}
      </ol>

      <form onSubmit={handleSubmit} noValidate>
        {step === 0 && (
          <div className="space-y-5">
            <FormField label="Full name" htmlFor="fullName" error={errors.fullName}>
              <input
                id="fullName"
                type="text"
                value={form.fullName}
                onChange={(e) => update('fullName', e.target.value)}
                className={inputClass(errors.fullName)}
              />
            </FormField>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                label="Mobile number"
                htmlFor="phone"
                error={errors.phone}
                hint="11 digits, like 01012345678"
              >
                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={11}
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  placeholder="01012345678"
                  className={inputClass(errors.phone)}
                />
              </FormField>

              <FormField label="Date of birth" htmlFor="birthDate" error={errors.birthDate}>
                <input
                  id="birthDate"
                  type="date"
                  max={TODAY}
                  value={form.birthDate}
                  onChange={(e) => update('birthDate', e.target.value)}
                  className={inputClass(errors.birthDate)}
                />
              </FormField>
            </div>

            <FormField label="City" htmlFor="city" error={errors.city}>
              <input
                id="city"
                type="text"
                value={form.city}
                onChange={(e) => update('city', e.target.value)}
                className={inputClass(errors.city)}
              />
            </FormField>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Program" htmlFor="program" error={errors.program}>
                <select
                  id="program"
                  value={form.program}
                  onChange={(e) => update('program', e.target.value)}
                  className={inputClass(errors.program)}
                >
                  <option value="">Select a program</option>
                  {PROGRAMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Intake" htmlFor="intake" error={errors.intake}>
                <select
                  id="intake"
                  value={form.intake}
                  onChange={(e) => update('intake', e.target.value)}
                  className={inputClass(errors.intake)}
                >
                  <option value="">Select an intake</option>
                  {INTAKES.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>

            <fieldset>
              <legend className="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">Study mode</legend>
              <div className="flex gap-3">
                {['Full-time', 'Part-time'].map((mode) => (
                  <label
                    key={mode}
                    className={`flex flex-1 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5 text-sm ${
                      form.studyMode === mode
                        ? 'border-admissions bg-amber-50 text-admissions dark:border-amber-500 dark:bg-amber-950/50 dark:text-amber-300'
                        : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="studyMode"
                      value={mode}
                      checked={form.studyMode === mode}
                      onChange={() => update('studyMode', mode)}
                      className="accent-admissions"
                    />
                    {mode}
                  </label>
                ))}
              </div>
            </fieldset>

            <FormField
              label="Statement of purpose"
              htmlFor="statement"
              error={errors.statement}
              hint={`${form.statement.trim().length} / 50 characters minimum`}
            >
              <textarea
                id="statement"
                rows={5}
                value={form.statement}
                onChange={(e) => update('statement', e.target.value)}
                placeholder="Why do you want to join this program?"
                className={inputClass(errors.statement)}
              />
            </FormField>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <dl className="divide-y divide-slate-100 rounded-lg ring-1 ring-slate-200 dark:divide-slate-800 dark:ring-slate-800">
              {summary.map(([name, value]) => (
                <div key={name} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                  <dt className="text-slate-500 dark:text-slate-400">{name}</dt>
                  <dd className="text-right font-medium text-slate-900 dark:text-white">{value}</dd>
                </div>
              ))}
              <div className="px-4 py-3 text-sm">
                <dt className="text-slate-500 dark:text-slate-400">Statement of purpose</dt>
                <dd className="mt-1 whitespace-pre-line text-slate-900 dark:text-slate-200">{form.statement}</dd>
              </div>
            </dl>

            <div>
              <label className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={form.agree}
                  onChange={(e) => update('agree', e.target.checked)}
                  className="mt-0.5 accent-admissions"
                />
                I confirm that the information above is correct.
              </label>
              {errors.agree && (
                <p role="alert" className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {errors.agree}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
          <button
            type="button"
            onClick={step === 0 ? onCancel : handleBack}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            {step === 0 ? 'Cancel' : 'Back'}
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-admissions px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700"
          >
            {isLast ? 'Submit application' : 'Next'}
            {isLast ? <Send className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
          </button>
        </div>
      </form>
    </section>
  )
}