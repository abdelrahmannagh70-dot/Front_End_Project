import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Menu,
  Search,
  Bell,
  LogOut,
  BookOpen,
  ClipboardList,
  Database,
  CheckCheck,
  X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useStudent } from '../context/StoreContext'
import { getPendingAssignments, formatDate } from '../utils/lms'
import LogoutConfirmModal from './LogoutConfirmModal'
import ThemeToggle from './ThemeToggle'

const titles = {
  '/': 'Dashboard',
  '/sis': 'Student Information System',
  '/lms': 'Learning Management System',
  '/admissions': 'Admissions',
}

export default function Navbar({ onMenuClick }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { data } = useStudent()

  const [query, setQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [readIds, setReadIds] = useState([])
  const [logoutModalOpen, setLogoutModalOpen] = useState(false)

  const searchRef = useRef(null)
  const notifRef = useRef(null)

  const section = '/' + pathname.split('/')[1]
  const title = titles[section] ?? 'University Portal'

  const notifications = useMemo(() => {
    if (!data) return []
    const pending = getPendingAssignments(data.lms.courses).map((a) => ({
      id: `due-${a.id}`,
      title: `${a.title} due ${formatDate(a.due)}`,
      subtitle: a.courseName,
      to: `/lms/${a.courseId}`,
      type: 'deadline',
    }))
    const recent = data.activity.slice(0, 3).map((item) => ({
      id: `act-${item.id}`,
      title: item.title,
      subtitle: item.time,
      to: item.platform === 'sis' ? '/sis' : item.platform === 'admissions' ? '/admissions' : '/lms',
      type: 'activity',
    }))
    return [...pending, ...recent]
  }, [data])

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q || !data) return []

    const results = []
    for (const course of data.lms.courses) {
      if (
        course.name.toLowerCase().includes(q) ||
        course.code.toLowerCase().includes(q) ||
        course.instructor.toLowerCase().includes(q)
      ) {
        results.push({
          id: `course-${course.id}`,
          label: `${course.code} — ${course.name}`,
          meta: `LMS Course · ${course.instructor}`,
          to: `/lms/${course.id}`,
          icon: BookOpen,
        })
      }
      for (const a of course.assignments) {
        if (a.title.toLowerCase().includes(q)) {
          results.push({
            id: `assign-${a.id}`,
            label: a.title,
            meta: `Assignment · ${course.name}`,
            to: `/lms/${course.id}`,
            icon: ClipboardList,
          })
        }
      }
    }

    for (const item of data.sis.transcript) {
      if (
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
      ) {
        results.push({
          id: `sis-${item.code}-${item.term}`,
          label: `${item.code} — ${item.name}`,
          meta: `Transcript · ${item.term} (${item.grade})`,
          to: '/sis',
          icon: Database,
        })
      }
    }

    return results.slice(0, 6)
  }, [query, data])

  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleSelectResult(to) {
    setQuery('')
    setSearchFocused(false)
    navigate(to)
  }

  function handleMarkAllRead() {
    setReadIds(notifications.map((n) => n.id))
  }

  function handleConfirmLogout() {
    setLogoutModalOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95 sm:gap-4 sm:px-6">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </button>

        <h1 className="flex-1 truncate text-lg font-semibold text-slate-900 dark:text-white">
          {title}
        </h1>

        <div ref={searchRef} className="relative hidden md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setQuery(e.target.value)
              setSearchFocused(true)
            }}
            placeholder="Search courses, assignments..."
            aria-label="Search courses and assignments"
            className="w-64 rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm text-slate-900 outline-none transition focus:w-72 focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:bg-slate-800"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {searchFocused && query.trim().length > 0 && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
              {searchResults.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  No results found for &ldquo;{query}&rdquo;
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {searchResults.map((res) => (
                    <li key={res.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectResult(res.to)}
                        className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
                      >
                        <res.icon className="mt-0.5 h-4 w-4 shrink-0 text-brand dark:text-indigo-400" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                            {res.label}
                          </p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{res.meta}</p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <ThemeToggle />

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800 sm:w-96">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Notifications</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-brand transition hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/60"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No notifications right now.
                </p>
              ) : (
                <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                  {notifications.map((n) => {
                    const isUnread = !readIds.includes(n.id)
                    return (
                      <li key={n.id}>
                        <button
                          type="button"
                          onClick={() => {
                            if (isUnread) setReadIds((prev) => [...prev, n.id])
                            setNotifOpen(false)
                            navigate(n.to)
                          }}
                          className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                            isUnread ? 'bg-indigo-50/40 dark:bg-indigo-950/40' : ''
                          }`}
                        >
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                              isUnread ? 'bg-brand' : 'bg-slate-300 dark:bg-slate-600'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-slate-900 dark:text-white">{n.title}</p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{n.subtitle}</p>
                          </div>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-3 dark:border-slate-700">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-brand text-sm font-semibold text-white shadow-xs">
            {user.name.charAt(0)}
          </div>
          <div className="hidden text-sm sm:block">
            <p className="font-medium leading-tight text-slate-900 dark:text-white">{user.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">ID: {user.studentId}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setLogoutModalOpen(true)}
          className="rounded-xl p-2 text-slate-600 transition hover:bg-red-50 hover:text-red-600 dark:text-slate-300 dark:hover:bg-red-950/50 dark:hover:text-red-400"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </header>

      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  )
}
