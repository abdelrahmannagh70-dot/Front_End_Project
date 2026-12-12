import { NavLink } from 'react-router-dom'
import {
  GraduationCap,
  Users,
  ClipboardCheck,
  MapPin,
  FileText,
  ListChecks,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const links = [
  {
    to: '/faculty',
    end: true,
    label: 'My classes',
    sublabel: 'Rosters & course overview',
    icon: Users,
  },
  {
    to: '/faculty/grades',
    end: false,
    label: 'Gradebook',
    sublabel: 'Publish grades to SIS',
    icon: ClipboardCheck,
  },
  {
    to: '/faculty/gps',
    end: false,
    label: 'GPS Simulator',
    sublabel: 'Coordinates & geofence',
    icon: MapPin,
  },
  {
    to: '/faculty/transcript',
    end: false,
    label: 'Transcript PDF',
    sublabel: 'Generate, print & export',
    icon: FileText,
  },
  {
    to: '/faculty/traceability',
    end: false,
    label: 'Traceability',
    sublabel: 'Requirements matrix',
    icon: ListChecks,
  },
]

export default function FacultySidebar({ open, onClose }) {
  const { user } = useAuth()

  return (
    <aside
      aria-label="Faculty navigation"
      className={`no-print fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-800 bg-slate-900 text-white transition-transform duration-200 ease-out dark:bg-slate-950 lg:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/30">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-sm font-bold tracking-tight text-white">
              Faculty Portal
            </span>
            <span className="block text-[11px] font-medium text-slate-400">
              University Portal
            </span>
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
          Teaching &amp; Tools
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl border-l-2 px-3 py-2.5 text-sm transition-all ${
                isActive
                  ? 'border-emerald-400 bg-white/10 font-semibold text-white shadow-sm'
                  : 'border-transparent font-medium text-slate-300 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <link.icon
                  className={`h-5 w-5 shrink-0 transition-colors ${
                    isActive
                      ? 'text-emerald-400'
                      : 'text-slate-400 group-hover:text-slate-200'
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
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-500/20 text-sm font-bold text-emerald-300">
              {user.name.replace('Dr. ', '').charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{user.name}</p>
              <p className="flex items-center gap-1 truncate text-[11px] text-slate-400">
                <ShieldCheck className="h-3 w-3 text-emerald-400" />
                {user.role} · {user.studentId}
              </p>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
