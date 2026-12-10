import { studentData } from '../data/studentData'
import { STAGES, completedCount, getStatusLabel } from './admissions'

// Merge an admin override (stage changes / rejection) into an application.
export function applyOverride(application, overrides) {
  const o = overrides[application.id]
  return o ? { ...application, ...o } : application
}

// One flat list of every application across all students:
// the seeded ones from studentData + the ones students submitted (store),
// with the admin's decisions applied.
export function collectApplications(admin, store) {
  const nameOf = (studentId) =>
    admin.students.find((s) => s.studentId === studentId)?.name ?? studentId

  const rows = []

  for (const [studentId, record] of Object.entries(studentData)) {
    for (const app of record.admissions.applications) {
      rows.push({ ...app, studentId, studentName: nameOf(studentId) })
    }
  }

  for (const changes of Object.values(store)) {
    for (const app of changes.newApplications ?? []) {
      rows.push({ ...app })
    }
  }

  return rows
    .map((app) => applyOverride(app, admin.appOverrides))
    .filter((app) => !app.deleted)
    .map((app) => ({ ...app, status: getStatusLabel(app), done: completedCount(app) }))
}

export function countRegistrations(store) {
  const counts = {}
  for (const changes of Object.values(store)) {
    for (const code of changes.registeredCourses ?? []) {
      counts[code] = (counts[code] ?? 0) + 1
    }
  }
  return counts
}

export function applicationsByStage(applications) {
  return STAGES.map((stage, i) => ({
    stage: stage.replace('Application ', 'App. '),
    count: applications.filter((a) => a.status !== 'Rejected' && a.done === i + 1).length,
  }))
}
