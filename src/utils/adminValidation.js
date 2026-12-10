import { users } from '../data/users'
import { PROGRAMS } from './admissions'
import { gradePoints } from './gpa'

export const ALL_PROGRAMS = ['B.Sc. Computer Science', ...PROGRAMS]
export const GRADES = Object.keys(gradePoints)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const COURSE_CODE_RE = /^[A-Z]{2,5}\d{3}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

const reservedEmails = users.filter((u) => u.role !== 'Student').map((u) => u.email)

export function nextStudentId(students) {
  const numbers = students.map((s) => Number(s.studentId)).filter((n) => !Number.isNaN(n))
  const max = numbers.length ? Math.max(...numbers) : 2026000
  return String(max + 1)
}

export function validateStudent(form, students, editingId = null) {
  const errors = {}
  const email = form.email.trim().toLowerCase()

  if (form.name.trim().length < 3) errors.name = 'Enter the full name (at least 3 characters).'

  if (!EMAIL_RE.test(email)) {
    errors.email = 'Enter a valid email address.'
  } else if (
    reservedEmails.includes(email) ||
    students.some((s) => s.id !== editingId && s.email.toLowerCase() === email)
  ) {
    errors.email = 'This email is already used by another account.'
  }

  if (!form.program) errors.program = 'Choose a program.'

  if (!editingId && form.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.'
  } else if (editingId && form.password && form.password.length < 6) {
    errors.password = 'Password must be at least 6 characters (or leave empty to keep it).'
  }

  return errors
}

export function validateCourse(form, courses, editingCode = null) {
  const errors = {}
  const code = form.code.trim().toUpperCase()
  const credits = Number(form.credits)
  const seats = Number(form.seats)

  if (!COURSE_CODE_RE.test(code)) {
    errors.code = 'Use a code like CS410 (2–5 letters then 3 digits).'
  } else if (code !== editingCode && courses.some((c) => c.code === code)) {
    errors.code = 'A course with this code already exists.'
  }

  if (form.name.trim().length < 3) errors.name = 'Enter the course name.'
  if (!Number.isInteger(credits) || credits < 1 || credits > 6) {
    errors.credits = 'Credits must be a whole number from 1 to 6.'
  }
  if (form.instructor.trim().length < 3) errors.instructor = 'Enter the instructor name.'
  if (form.days.trim().length < 2) errors.days = 'Enter the days, like Sun / Tue.'
  if (!TIME_RE.test(form.time.trim())) errors.time = 'Use 24-hour time, like 10:00.'
  if (form.seats === '' || !Number.isInteger(seats) || seats < 0) {
    errors.seats = 'Seats must be 0 or more.'
  }

  return errors
}

export function validateGrade(form, transcript) {
  const errors = {}
  const code = form.code.trim().toUpperCase()
  const credits = Number(form.credits)

  if (!COURSE_CODE_RE.test(code)) errors.code = 'Use a code like CS410.'
  if (form.name.trim().length < 3) errors.name = 'Enter the course name.'
  if (form.term.trim().length < 3) errors.term = 'Enter the term, like Fall 26.'
  if (!Number.isInteger(credits) || credits < 1 || credits > 6) {
    errors.credits = 'Credits must be from 1 to 6.'
  }
  if (!GRADES.includes(form.grade)) errors.grade = 'Choose a grade.'

  if (
    !errors.code &&
    !errors.term &&
    transcript.some((t) => t.code === code && t.term === form.term.trim())
  ) {
    errors.code = 'This student already has a grade for this course in this term.'
  }

  return errors
}
