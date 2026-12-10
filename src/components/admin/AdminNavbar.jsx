import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Menu, LogOut } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import LogoutConfirmModal from '../LogoutConfirmModal'

const titles = {
  '/admin': 'Admin Overview',
  '/admin/students': 'Student Management',
  '/admin/courses': 'Course Catalog',
  '/admin/grades': 'Grade Management',
  '/admin/admissions': 'Admissions Review',
  '/admin/activity': 'Activity Log',
}

export default function AdminNavbar({ onMenuClick }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [logoutOpen, setLogoutOpen] = useState(false)

  function handleConfirmLogout() {
    setLogoutOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-sm sm:gap-4 sm:px-6">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </button>

        <h1 className="flex-1 truncate text-lg font-semibold text-slate-900">
          {titles[pathname] ?? 'Admin Console'}
        </h1>

        <span className="hidden rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700 ring-1 ring-inset ring-violet-200 sm:inline">
          Administrator
        </span>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-3">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-violet-600 text-sm font-semibold text-white">
            {user.name.charAt(0)}
          </div>
          <div className="hidden text-sm sm:block">
            <p className="font-medium leading-tight text-slate-900">{user.name}</p>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setLogoutOpen(true)}
          className="rounded-xl p-2 text-slate-600 transition hover:bg-red-50 hover:text-red-600"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </header>

      <LogoutConfirmModal
        isOpen={logoutOpen}
        onCancel={() => setLogoutOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  )
}
