export const emptyChanges = {
  submittedAssignments: [],
  registeredCourses: [],
  newApplications: [],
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

// Turns a catalog course (SIS) into a course card for the LMS.
function toLmsCourse(course) {
  return {
    id: course.code.toLowerCase(),
    code: course.code,
    name: course.name,
    instructor: course.instructor,
    schedule: `${course.days} · ${course.time}`,
    progress: 0,
    assignments: [],
    materials: [],
  }
}

export function mergeStudent(base, changes, admin = {}) {
  const catalog = admin.catalog ?? base.sis.availableCourses

  const baseCourses = base.lms.courses.map((course) => ({
    ...course,
    assignments: course.assignments.map((a) =>
      changes.submittedAssignments.includes(a.id) && a.status === 'pending'
        ? { ...a, status: 'submitted' }
        : a
    ),
  }))

  // Courses the student registered for (SIS) also appear in the LMS.
  // If the admin removed a course from the catalog, it disappears here too.
  const registeredCourses = changes.registeredCourses
    .map((code) => catalog.find((c) => c.code === code))
    .filter(Boolean)
    .map(toLmsCourse)

  const courses = [...baseCourses, ...registeredCourses]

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
      availableCourses: catalog,
      transcript: [...base.sis.transcript, ...(admin.grades ?? [])],
      registeredCourses: changes.registeredCourses,
    },
    lms: { ...base.lms, courses },
    admissions: {
      ...base.admissions,
      applications,
    },
    activity: [...newActivity, ...base.activity].slice(0, 6),
  }
}