import { NavLink } from 'react-router-dom'
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  BookMarked,
  Award,
  FileCheck2,
  History,
  RefreshCw,
  X,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const links = [
  { to: '/admin', label: 'Overview', sublabel: 'Stats & activity', icon: LayoutDashboard },
  { to: '/admin/students', label: 'Students', sublabel: 'SIS · accounts & records', icon: Users },
  { to: '/admin/courses', label: 'Courses', sublabel: 'SIS · registration catalog', icon: BookMarked },
  { to: '/admin/grades', label: 'Grades', sublabel: 'SIS · transcripts', icon: Award },
  { to: '/admin/admissions', label: 'Admissions', sublabel: 'Review applications', icon: FileCheck2 },
  { to: '/admin/integration', label: 'Integration Hub', sublabel: 'Sync jobs & errors', icon: RefreshCw },
  { to: '/admin/activity', label: 'Activity log', sublabel: 'Admin actions', icon: History },
]

export default function AdminSidebar({ open, onClose }) {
  const { user } = useAuth()

  return (
    <aside
      aria-label="Admin navigation"
      className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-800 bg-slate-950 text-white transition-transform duration-200 ease-out lg:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300 ring-1 ring-violet-400/30">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-sm font-bold tracking-tight">Admin Console</span>
            <span className="block text-[11px] font-medium text-slate-400">University Portal</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pt-5 pb-2">
        <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Management
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/admin'}
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl border-l-2 px-3 py-2.5 text-sm transition-all ${
                isActive
                  ? 'border-violet-400 bg-white/10 font-semibold text-white shadow-sm'
                  : 'border-transparent font-medium text-slate-300 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <link.icon
                  className={`h-5 w-5 shrink-0 ${
                    isActive ? 'text-violet-300' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <span className="block truncate">{link.label}</span>
                  <span className="block truncate text-[11px] font-normal text-slate-400">
                    {link.sublabel}
                  </span>
                </div>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {user && (
        <div className="border-t border-slate-800/80 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-800/60 p-3 ring-1 ring-white/5">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-violet-500/20 text-sm font-bold text-violet-200">
              {user.name.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{user.name}</p>
              <p className="truncate text-[11px] text-violet-300">Administrator</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
