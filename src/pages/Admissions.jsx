import { useState } from 'react'
import { BadgeCheck, FileText, FileCheck, Plus, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useStudent } from '../context/StoreContext'
import StatCard from '../components/StatCard'
import ApplicationCard from '../components/ApplicationCard'
import DocumentList from '../components/DocumentList'
import NewApplicationForm from '../components/NewApplicationForm'

export default function Admissions() {
  const { user } = useAuth()
  const { data, actions } = useStudent()
  const [showForm, setShowForm] = useState(false)
  const [lastSubmitted, setLastSubmitted] = useState(null)

  if (!data) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Admissions</h2>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          No student record is linked to this account.
        </p>
      </div>
    )
  }

  const { applications, documents } = data.admissions
  const verifiedDocs = documents.filter((d) => d.status === 'verified').length

  function startForm() {
    setLastSubmitted(null)
    setShowForm(true)
  }

  function handleSubmit(application) {
    actions.addApplication(application)
    setLastSubmitted(application.id)
    setShowForm(false)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Admissions</h2>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Track your applications and manage your documents.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Enrollment status"
          value={data.admissions.status}
          hint={data.admissions.note}
          platform="admissions"
          icon={BadgeCheck}
        />
        <StatCard
          label="Applications"
          value={applications.length}
          hint="Submitted to date"
          platform="admissions"
          icon={FileText}
        />
        <StatCard
          label="Documents"
          value={`${verifiedDocs} / ${documents.length}`}
          hint="Verified"
          platform="admissions"
          icon={FileCheck}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {lastSubmitted && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <p>
                Your application{' '}
                <span className="font-mono font-medium">{lastSubmitted}</span> was submitted.
                You can follow its progress below.
              </p>
            </div>
          )}

          {showForm ? (
            <NewApplicationForm
              user={user}
              onSubmit={handleSubmit}
              onCancel={() => setShowForm(false)}
            />
          ) : (
            applications.map((app) => <ApplicationCard key={app.id} application={app} />)
          )}
        </div>

        <aside className="h-fit space-y-6">
          {!showForm && (
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Apply for a program</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Start a new postgraduate application. It takes about 3 minutes.
              </p>
              <button
                onClick={startForm}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-admissions py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700"
              >
                <Plus className="h-4 w-4" />
                Start new application
              </button>
            </div>
          )}

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Required documents</h3>
            <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">Source: Admissions office</p>
            <DocumentList documents={documents} />
          </div>
        </aside>
      </div>
    </div>
  )
}