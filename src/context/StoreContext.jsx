import { createContext, useContext, useEffect, useReducer } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useAdmin } from '../hooks/useAdmin'
import { getStudentData } from '../data/studentData'
import { emptyChanges, mergeStudent } from '../utils/merge'

const StoreContext = createContext(null)
const STORAGE_KEY = 'uni-portal-store'

function loadStore() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : {}
  } catch {
    return {}
  }
}

function reducer(state, action) {
  // Spread emptyChanges first so records saved by an older version
  // (without the newer fields, e.g. waitlist) never crash.
  const current = { ...emptyChanges, ...state[action.studentId] }
  let next

  switch (action.type) {
    case 'SUBMIT_ASSIGNMENT': {
      if (current.submittedAssignments.includes(action.assignmentId)) return state
      next = {
        ...current,
        submittedAssignments: [...current.submittedAssignments, action.assignmentId],
        activity: [action.event, ...current.activity],
      }
      break
    }

    case 'CONFIRM_REGISTRATION': {
      const same =
        action.codes.length === current.registeredCourses.length &&
        action.codes.every((code) => current.registeredCourses.includes(code))
      if (same) return state

      next = {
        ...current,
        registeredCourses: action.codes,
        activity: [action.event, ...current.activity],
      }
      break
    }

    case 'ADD_APPLICATION': {
      next = {
        ...current,
        newApplications: [action.application, ...current.newApplications],
        activity: [action.event, ...current.activity],
      }
      break
    }

    case 'JOIN_WAITLIST': {
      if (current.waitlist.includes(action.code)) return state
      next = {
        ...current,
        waitlist: [...current.waitlist, action.code],
        activity: [action.event, ...current.activity],
      }
      break
    }

    case 'LEAVE_WAITLIST': {
      if (!current.waitlist.includes(action.code)) return state
      next = {
        ...current,
        waitlist: current.waitlist.filter((c) => c !== action.code),
        activity: [action.event, ...current.activity],
      }
      break
    }

    default:
      return state
  }

  return { ...state, [action.studentId]: next }
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, loadStore)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  return (
    <StoreContext.Provider value={{ state, dispatch }}>
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  return useContext(StoreContext)
}

function makeEvent(platform, title) {
  return {
    id: `ev-${Date.now()}`,
    platform,
    title,
    createdAt: new Date().toISOString(),
  }
}

export function useStudent() {
  const { user } = useAuth()
  const { state, dispatch } = useStore()
  const { state: admin, actions: adminActions } = useAdmin()
  const studentId = user.studentId

  const base = getStudentData(studentId)
  const changes = { ...emptyChanges, ...state[studentId] }
  const data = base
    ? mergeStudent(base, changes, {
        catalog: admin.catalog,
        appOverrides: admin.appOverrides,
        grades: admin.grades.filter((g) => g.studentId === studentId),
      })
    : null

  const actions = {
    submitAssignment(assignment, courseName) {
      dispatch({
        type: 'SUBMIT_ASSIGNMENT',
        studentId,
        assignmentId: assignment.id,
        event: makeEvent('lms', `Submitted "${assignment.title}" in ${courseName}`),
      })
    },

    confirmRegistration(codes) {
      const label = codes.length === 1 ? 'course' : 'courses'
      const previous = changes.registeredCourses
      const same =
        codes.length === previous.length && codes.every((code) => previous.includes(code))

      dispatch({
        type: 'CONFIRM_REGISTRATION',
        studentId,
        codes,
        event: makeEvent('sis', `Registered for ${codes.length} ${label} for Spring 27`),
      })

      // SIS -> LMS: the new registration has to reach the course rosters.
      if (!same) {
        adminActions.runSync('roster', `${codes.join(', ')} · ${user.name}`)
      }
    },

    joinWaitlist(course) {
      dispatch({
        type: 'JOIN_WAITLIST',
        studentId,
        code: course.code,
        event: makeEvent('sis', `Joined the waitlist for ${course.code} — ${course.name}`),
      })
    },

    leaveWaitlist(course) {
      dispatch({
        type: 'LEAVE_WAITLIST',
        studentId,
        code: course.code,
        event: makeEvent('sis', `Left the waitlist for ${course.code}`),
      })
    },

    addApplication(application) {
      dispatch({
        type: 'ADD_APPLICATION',
        studentId,
        application: { ...application, studentId, studentName: user.name },
        event: makeEvent('admissions', `Application submitted: ${application.program}`),
      })
    },
  }

  return { data, actions }
}