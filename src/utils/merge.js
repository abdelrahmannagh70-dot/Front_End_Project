export const emptyChanges = {
  submittedAssignments: [],
  registeredCourses: [],
  newApplications: [],
  waitlist: [],
  activity: [],
}

export function timeAgo(iso) {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`

  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? '' : 's'} ago`
}

export function mergeStudent(base, changes, admin = {}) {
  const courses = base.lms.courses.map((course) => ({
    ...course,
    assignments: course.assignments.map((a) =>
      changes.submittedAssignments.includes(a.id) && a.status === 'pending'
        ? { ...a, status: 'submitted' }
        : a
    ),
  }))

  const newActivity = changes.activity.map((e) => ({
    ...e,
    time: timeAgo(e.createdAt),
  }))

  const overrides = admin.appOverrides ?? {}
  const applications = [...changes.newApplications, ...base.admissions.applications]
    .map((a) => (overrides[a.id] ? { ...a, ...overrides[a.id] } : a))
    .filter((a) => !a.deleted)

  return {
    ...base,
    sis: {
      ...base.sis,
      availableCourses: admin.catalog ?? base.sis.availableCourses,
      transcript: [...base.sis.transcript, ...(admin.grades ?? [])],
      registeredCourses: changes.registeredCourses,
      waitlist: changes.waitlist ?? [],
    },
    lms: { ...base.lms, courses },
    admissions: {
      ...base.admissions,
      applications,
    },
    activity: [...newActivity, ...base.activity].slice(0, 6),
  }
}