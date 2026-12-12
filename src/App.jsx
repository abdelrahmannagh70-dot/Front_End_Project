import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import RoleRoute from './components/RoleRoute'
import { homeFor } from './utils/roles'
import MainLayout from './layouts/MainLayout'
import AdminLayout from './layouts/AdminLayout'
import FacultyLayout from './layouts/FacultyLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import SIS from './pages/SIS'
import LMS from './pages/LMS'
import CourseDetail from './pages/CourseDetail'
import Admissions from './pages/Admissions'
import NotFound from './pages/NotFound'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminStudents from './pages/admin/AdminStudents'
import AdminCourses from './pages/admin/AdminCourses'
import AdminGrades from './pages/admin/AdminGrades'
import AdminAdmissions from './pages/admin/AdminAdmissions'
import AdminActivity from './pages/admin/AdminActivity'
import AdminIntegration from './pages/admin/AdminIntegration'
import FacultyCourses from './pages/faculty/FacultyCourses'
import FacultyGrades from './pages/faculty/FacultyGrades'
import FacultyGps from './pages/faculty/FacultyGps'
import FacultyTranscript from './pages/faculty/FacultyTranscript'
import FacultyTraceability from './pages/faculty/FacultyTraceability'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        {/* Admin area: only the Admin role can enter */}
        <Route element={<RoleRoute allow={['Admin']} redirectTo={homeFor} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="students" element={<AdminStudents />} />
            <Route path="courses" element={<AdminCourses />} />
            <Route path="grades" element={<AdminGrades />} />
            <Route path="admissions" element={<AdminAdmissions />} />
            <Route path="integration" element={<AdminIntegration />} />
            <Route path="activity" element={<AdminActivity />} />
          </Route>
        </Route>

        {/* Faculty area: class rosters, gradebook, GPS simulator, transcripts & traceability */}
        <Route element={<RoleRoute allow={['Faculty']} redirectTo={homeFor} />}>
          <Route path="/faculty" element={<FacultyLayout />}>
            <Route index element={<FacultyCourses />} />
            <Route path="grades" element={<FacultyGrades />} />
            <Route path="gps" element={<FacultyGps />} />
            <Route path="transcript" element={<FacultyTranscript />} />
            <Route path="traceability" element={<FacultyTraceability />} />
          </Route>
        </Route>

        {/* Student / staff area: admins and faculty are sent to their own area */}
        <Route element={<RoleRoute deny={['Admin', 'Faculty']} redirectTo={homeFor} />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/sis" element={<SIS />} />
            <Route path="/lms" element={<LMS />} />
            <Route path="/lms/:courseId" element={<CourseDetail />} />
            <Route path="/admissions" element={<Admissions />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}