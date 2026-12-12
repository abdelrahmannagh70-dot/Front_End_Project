import { useState } from 'react'
import { Award, BookOpen, CalendarDays } from 'lucide-react'
import { calcGpa } from '../utils/gpa'
import StatCard from '../components/StatCard'
import Tabs from '../components/Tabs'
import TranscriptTab from '../components/TranscriptTab'
import RegistrationTab from '../components/RegistrationTab'
import { useStudent } from '../context/StoreContext'

const tabs = [
  { id: 'transcript', label: 'Transcript' },
  { id: 'registration', label: 'Registration' },
]

export default function SIS() {
  const { data, actions } = useStudent()
  const [tab, setTab] = useState('transcript')

  if (!data) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Student Information System</h2>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          No student record is linked to this account.
        </p>
      </div>
    )
  }

  const { transcript, availableCourses, creditsTotal, registeredCourses, waitlist } = data.sis
  const totalCredits = transcript.reduce((sum, c) => sum + c.credits, 0)
  const termsCount = new Set(transcript.map((c) => c.term)).size

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Student Information System</h2>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Your academic record and course registration.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Cumulative GPA"
          value={calcGpa(transcript).toFixed(2)}
          hint="Calculated from your transcript"
          platform="sis"
          icon={Award}
        />
        <StatCard
          label="Credits earned"
          value={totalCredits}
          hint={`of ${creditsTotal} required`}
          platform="sis"
          icon={BookOpen}
        />
        <StatCard
          label="Terms completed"
          value={termsCount}
          hint="Since enrollment"
          platform="sis"
          icon={CalendarDays}
        />
      </div>

      <div>
        <Tabs tabs={tabs} active={tab} onChange={setTab} />

        <div className="pt-6">
          <div className={tab === 'transcript' ? '' : 'hidden'}>
            <TranscriptTab transcript={transcript} />
          </div>
          <div className={tab === 'registration' ? '' : 'hidden'}>
            <RegistrationTab
              courses={availableCourses}
              registered={registeredCourses}
              transcript={transcript}
              waitlist={waitlist}
              onConfirm={actions.confirmRegistration}
              onJoinWaitlist={actions.joinWaitlist}
              onLeaveWaitlist={actions.leaveWaitlist}
            />
          </div>
        </div>
      </div>
    </div>
  )
}