import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import FacultySidebar from '../components/faculty/FacultySidebar'
import FacultyNavbar from '../components/faculty/FacultyNavbar'

export default function FacultyLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <FacultySidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {sidebarOpen && (
        <div
          className="no-print fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="lg:pl-64">
        <FacultyNavbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="mx-auto max-w-6xl p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
