import { users } from '../data/users'
import { studentData } from '../data/studentData'

export const ADMIN_STORAGE_KEY = 'uni-portal-admin'

// Initial admin data, built from the existing demo data (users + studentData).
// This keeps SIS as the single source of truth: the admin starts from the same
// records the students already see, then edits them.
export function buildSeed() {
  const students = users
    .filter((u) => u.role === 'Student')
    .map((u) => ({
      id: `stu-${u.studentId}`,
      studentId: u.studentId,
      name: u.name,
      email: u.email,
      password: u.password,
      program:
        studentData[u.studentId]?.admissions.applications[0]?.program ?? 'Not assigned',
      status: 'Active',
      createdAt: '2024-09-01',
    }))

  const firstRecord = Object.values(studentData)[0]
  const catalog = (firstRecord?.sis.availableCourses ?? []).map((c) => ({ ...c }))
  return { students, catalog, appOverrides: {}, grades: [], syncJobs: [], log: [] }

}

export function loadAdminState() {
  const seed = buildSeed()
  try {
    const saved = localStorage.getItem(ADMIN_STORAGE_KEY)
    return saved ? { ...seed, ...JSON.parse(saved) } : seed
  } catch {
    return seed
  }
}

// Accounts that can sign in: built-in staff/admin accounts + students managed by the admin.
export function getLoginUsers() {
  const builtIn = users.filter((u) => u.role !== 'Student')
  const accounts = loadAdminState().students.map((s) => ({
    id: s.id,
    name: s.name,
    email: s.email,
    password: s.password,
    role: 'Student',
    studentId: s.studentId,
    suspended: s.status !== 'Active',
  }))
  return [...builtIn, ...accounts]
}
