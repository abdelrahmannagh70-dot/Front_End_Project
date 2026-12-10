export const STAGES = [
  'Application submitted',
  'Documents verified',
  'Admission decision',
  'Fees paid',
  'Enrolled',
]

export const PROGRAMS = [
  'M.Sc. Artificial Intelligence',
  'M.Sc. Software Engineering',
  'M.Sc. Data Science',
  'M.Sc. Cyber Security',
]

export const INTAKES = ['Fall 2027', 'Spring 2028']

export function completedCount(application) {
  const firstPending = application.stageDates.findIndex((d) => d === null)
  return firstPending === -1 ? STAGES.length : firstPending
}

export function getStatusLabel(application) {
  if (application.rejected) return 'Rejected'
  const done = completedCount(application)
  if (done === STAGES.length) return 'Completed'
  if (done === 1) return 'Submitted'
  return 'In progress'
}

export function formatFullDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function getAge(iso) {
  const birth = new Date(iso)
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--
  }
  return age
}

export function validateStep(step, form) {
  const errors = {}

  if (step === 0) {
    if (form.fullName.trim().length < 3) {
      errors.fullName = 'Enter your full name (at least 3 characters).'
    }
    if (!/^01[0125]\d{8}$/.test(form.phone.trim())) {
      errors.phone = 'Enter a valid 11-digit mobile number, like 01012345678.'
    }
    if (!form.birthDate) {
      errors.birthDate = 'Select your date of birth.'
    } else if (getAge(form.birthDate) < 18) {
      errors.birthDate = 'You must be at least 18 years old.'
    }
    if (form.city.trim().length < 2) {
      errors.city = 'Enter your city.'
    }
  }

  if (step === 1) {
    if (!form.program) errors.program = 'Choose a program.'
    if (!form.intake) errors.intake = 'Choose an intake.'
    if (form.statement.trim().length < 50) {
      errors.statement = 'Your statement must be at least 50 characters.'
    }
  }

  if (step === 2) {
    if (!form.agree) errors.agree = 'Please confirm before submitting.'
  }

  return errors
}

export function createApplication(form) {
  const today = new Date().toISOString().slice(0, 10)
  const year = new Date().getFullYear()
  const number = Math.floor(1000 + Math.random() * 9000)

  return {
    id: `APP-${year}-${number}`,
    program: form.program,
    type: 'Postgraduate',
    intake: form.intake,
    stageDates: [today, null, null, null, null],
  }
}