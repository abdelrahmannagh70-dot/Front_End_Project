export function getPendingAssignments(courses) {
  return courses.flatMap((course) =>
    course.assignments
      .filter((a) => a.status === 'pending')
      .map((a) => ({ ...a, courseId: course.id, courseName: course.name }))
  )
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}