// Smart registration rules: schedule conflicts and prerequisites.

const CLASS_MINUTES = 90 // every class is assumed to last 90 minutes

function toMinutes(time) {
  const [h, m] = String(time).split(':').map(Number)
  return h * 60 + (m || 0)
}

export function parseDays(days) {
  return String(days)
    .split('/')
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean)
}

export function hasTimeConflict(a, b) {
  const daysB = parseDays(b.days)
  const shareDay = parseDays(a.days).some((d) => daysB.includes(d))
  if (!shareDay) return false
  return Math.abs(toMinutes(a.time) - toMinutes(b.time)) < CLASS_MINUTES
}

// Returns the already-selected course that clashes with `course`, or null.
export function findConflict(course, selectedCourses) {
  return (
    selectedCourses.find((c) => c.code !== course.code && hasTimeConflict(course, c)) ?? null
  )
}

// A course counts as passed when it is on the transcript with any grade except F.
export function passedCodes(transcript) {
  return new Set(transcript.filter((t) => t.grade !== 'F').map((t) => t.code))
}

// Prerequisite codes the student has not passed yet.
export function missingPrerequisites(course, transcript) {
  const passed = passedCodes(transcript)
  return (course.prerequisites ?? []).filter((code) => !passed.has(code))
}

// "CS401 — Machine Learning" (falls back to the bare code).
export function courseLabel(code, catalog, transcript) {
  const found =
    catalog.find((c) => c.code === code) ?? transcript.find((t) => t.code === code)
  return found ? `${code} — ${found.name}` : code
}