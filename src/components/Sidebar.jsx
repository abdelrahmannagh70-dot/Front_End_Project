import { NavLink } from 'react-router-dom'
import {
  GraduationCap,
  LayoutDashboard,
  Database,
  BookOpen,
  UserPlus,
  X,
} from 'lucide-react'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, color: 'text-indigo-400' },
  { to: '/sis', label: 'SIS', icon: Database, color: 'text-blue-400' },
  { to: '/lms', label: 'LMS', icon: BookOpen, color: 'text-emerald-400' },
  { to: '/admissions', label: 'Admissions', icon: UserPlus, color: 'text-amber-400' },
]

export default function Sidebar({ open, onClose }) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-slate-900 text-white transition-transform duration-200 lg:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex h-16 items-center justify-between px-5">
        <div className="flex items-center gap-3">
          <GraduationCap className="h-7 w-7 text-indigo-400" />
          <span className="text-lg font-bold">University Portal</span>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 hover:bg-white/10 lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="mt-4 flex flex-col gap-1 px-3">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-white/15 text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <link.icon className={`h-5 w-5 ${link.color}`} />
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}