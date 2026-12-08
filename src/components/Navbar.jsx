import { useLocation } from 'react-router-dom'
import { Menu, Search, Bell, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const titles = {
  '/': 'Dashboard',
  '/sis': 'Student Information System',
  '/lms': 'Learning Management System',
  '/admissions': 'Admissions',
}

export default function Navbar({ onMenuClick }) {
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
    const section = '/' + pathname.split('/')[1]
  const title = titles[section] ?? 'University Portal'

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
      <button
        onClick={onMenuClick}
        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-6 w-6" />
      </button>

      <h1 className="flex-1 truncate text-lg font-semibold text-slate-900">
        {title}
      </h1>

      <div className="relative hidden md:block">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search..."
          className="w-64 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
      </div>

      <button
        className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
      </button>

      <div className="flex items-center gap-3">
        <div className="grid h-9 w-9 place-items-center rounded-full bg-brand text-sm font-semibold text-white">
          {user.name.charAt(0)}
        </div>
        <div className="hidden text-sm sm:block">
          <p className="font-medium text-slate-900">{user.name}</p>
          <p className="text-slate-500">ID: {user.studentId}</p>
        </div>
      </div>

      <button
        onClick={logout}
        className="rounded-lg p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
        aria-label="Sign out"
        title="Sign out"
      >
        <LogOut className="h-5 w-5" />
      </button>
    </header>
  )
}