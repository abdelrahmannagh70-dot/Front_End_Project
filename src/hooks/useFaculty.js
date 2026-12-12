import { useAuth } from './useAuth'
import { useAdmin } from './useAdmin'
import { useStore } from '../context/StoreContext'

// The courses taught by the signed-in faculty member (matched by instructor name
// in the catalog) and the students registered in each of them.
export function useFaculty() {
  const { user } = useAuth()
  const { state: admin } = useAdmin()
  const { state: store } = useStore()

  const courses = admin.catalog.filter((c) => c.instructor === user.name)

  function rosterFor(code) {
    return admin.students.filter((s) => store[s.studentId]?.registeredCourses?.includes(code))
  }

  return { courses, rosterFor }
}