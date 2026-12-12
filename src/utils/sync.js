// Integration Hub: definition of the sync flows between the three systems.
// The flows are simulated: they behave like real integration jobs
// (running -> success / failed -> retry) without calling a real API.

export const SYNC_FLOWS = {
  roster: { label: 'Class roster sync', source: 'sis', target: 'lms' },
  grades: { label: 'Grades sync', source: 'lms', target: 'sis' },
  enrollment: { label: 'Enrollment sync', source: 'admissions', target: 'sis' },
}

export const FAIL_RATE = 0.2 // chance that a student/admin triggered job fails
export const SETTLE_MS = 1400 // how long a job stays in "running"

const ERRORS = [
  'Timeout while contacting the target system (504)',
  'Student ID not found in the target system',
  'Schema mismatch: unexpected field "term"',
  'Target system is under maintenance (503)',
]

export function pickError() {
  return ERRORS[Math.floor(Math.random() * ERRORS.length)]
}