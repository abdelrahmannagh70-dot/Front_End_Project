
import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import MainLayout from './layouts/MainLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import SIS from './pages/SIS'
import LMS from './pages/LMS'
import CourseDetail from './pages/CourseDetail'
import Admissions from './pages/Admissions'
import ChatbotWidget from './components/ChatbotWidget'

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/sis" element={<SIS />} />
            <Route path="/lms" element={<LMS />} />
            <Route path="/lms/:courseId" element={<CourseDetail />} />
            <Route path="/admissions" element={<Admissions />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ChatbotWidget />
    </>
  )
}
