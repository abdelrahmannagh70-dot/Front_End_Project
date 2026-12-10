import { useEffect, useReducer } from 'react'
import { AdminStoreContext } from './adminStoreContext'
import { useAuth } from '../hooks/useAuth'
import { ADMIN_STORAGE_KEY, buildSeed, loadAdminState } from '../utils/adminStorage'

function reducer(state, action) {
  const withLog = (next) =>
    action.log ? { ...next, log: [action.log, ...state.log].slice(0, 100) } : next

  switch (action.type) {
    case 'ADD_STUDENT':
      return withLog({ ...state, students: [action.student, ...state.students] })

    case 'UPDATE_STUDENT':
      return withLog({
        ...state,
        students: state.students.map((s) =>
          s.id === action.id ? { ...s, ...action.changes } : s
        ),
      })

    case 'DELETE_STUDENT':
      return withLog({
        ...state,
        students: state.students.filter((s) => s.id !== action.id),
        grades: state.grades.filter((g) => g.studentId !== action.studentId),
      })

    case 'ADD_COURSE':
      return withLog({ ...state, catalog: [...state.catalog, action.course] })

    case 'UPDATE_COURSE':
      return withLog({
        ...state,
        catalog: state.catalog.map((c) => (c.code === action.code ? action.course : c)),
      })

    case 'DELETE_COURSE':
      return withLog({
        ...state,
        catalog: state.catalog.filter((c) => c.code !== action.code),
      })

    case 'PATCH_APPLICATION':
      return withLog({
        ...state,
        appOverrides: {
          ...state.appOverrides,
          [action.id]: { ...state.appOverrides[action.id], ...action.patch },
        },
      })

    case 'ADD_GRADE':
      return withLog({ ...state, grades: [...state.grades, action.grade] })

    case 'DELETE_GRADE':
      return withLog({ ...state, grades: state.grades.filter((g) => g.id !== action.id) })

    case 'CLEAR_LOG':
      return { ...state, log: [] }

    case 'RESET':
      return { ...buildSeed(), log: [action.log] }

    default:
      return state
  }
}

function makeLog(platform, title, actor) {
  return {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    platform,
    title,
    actor,
    createdAt: new Date().toISOString(),
  }
}

export function AdminProvider({ children }) {
  const { user } = useAuth()
  const [state, dispatch] = useReducer(reducer, null, loadAdminState)
  const actor = user?.name ?? 'Admin'

  useEffect(() => {
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const log = (platform, title) => makeLog(platform, title, actor)

  const actions = {
    addStudent(student) {
      dispatch({
        type: 'ADD_STUDENT',
        student,
        log: log('sis', `Added student ${student.name} (${student.studentId})`),
      })
    },
    updateStudent(id, changes, name) {
      dispatch({
        type: 'UPDATE_STUDENT',
        id,
        changes,
        log: log('sis', `Updated student ${name}`),
      })
    },
    setStudentStatus(student, status) {
      dispatch({
        type: 'UPDATE_STUDENT',
        id: student.id,
        changes: { status },
        log: log('sis', `${status === 'Active' ? 'Activated' : 'Suspended'} account of ${student.name}`),
      })
    },
    deleteStudent(student) {
      dispatch({
        type: 'DELETE_STUDENT',
        id: student.id,
        studentId: student.studentId,
        log: log('sis', `Removed student ${student.name} (${student.studentId})`),
      })
    },
    addCourse(course) {
      dispatch({
        type: 'ADD_COURSE',
        course,
        log: log('sis', `Added course ${course.code} — ${course.name}`),
      })
    },
    updateCourse(code, course) {
      dispatch({
        type: 'UPDATE_COURSE',
        code,
        course,
        log: log('sis', `Updated course ${course.code}`),
      })
    },
    deleteCourse(course) {
      dispatch({
        type: 'DELETE_COURSE',
        code: course.code,
        log: log('sis', `Removed course ${course.code} — ${course.name}`),
      })
    },
    patchApplication(application, patch, title) {
      dispatch({
        type: 'PATCH_APPLICATION',
        id: application.id,
        patch,
        log: log('admissions', `${title}: ${application.id} (${application.studentName})`),
      })
    },
    addGrade(grade, studentName) {
      dispatch({
        type: 'ADD_GRADE',
        grade,
        log: log('sis', `Posted grade ${grade.grade} in ${grade.code} for ${studentName}`),
      })
    },
    deleteGrade(grade, studentName) {
      dispatch({
        type: 'DELETE_GRADE',
        id: grade.id,
        log: log('sis', `Removed grade for ${grade.code} from ${studentName}`),
      })
    },
    clearLog() {
      dispatch({ type: 'CLEAR_LOG' })
    },
    resetData() {
      dispatch({ type: 'RESET', log: log('sis', 'Reset admin data to the demo defaults') })
    },
  }

  return (
    <AdminStoreContext.Provider value={{ state, actions }}>
      {children}
    </AdminStoreContext.Provider>
  )
}
