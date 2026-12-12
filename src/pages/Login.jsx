import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import {
  GraduationCap,
  Database,
  BookOpen,
  UserPlus,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import ThemeToggle from '../components/ThemeToggle'

const platforms = [
  { name: 'SIS', text: 'Records, registration and grades', icon: Database, color: 'bg-sis' },
  { name: 'LMS', text: 'Courses, content and assessments', icon: BookOpen, color: 'bg-lms' },
  { name: 'Admissions', text: 'Applications and enrollment', icon: UserPlus, color: 'bg-admissions' },
]

export default function Login() {
  const { user, login } = useAuth()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) {
    return <Navigate to={from} replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  function fillDemo(demoEmail = 'student@uni.edu') {
    setEmail(demoEmail)
    setPassword('123456')
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-slate-900 p-12 text-white dark:bg-slate-950 dark:border-r dark:border-slate-800 lg:flex">
        <div className="flex items-center gap-3">
          <GraduationCap className="h-8 w-8 text-indigo-400" />
          <span className="text-xl font-bold">University Portal</span>
        </div>

        <div>
          <h1 className="text-4xl font-bold leading-tight">
            One login.
            <br />
            Three platforms.
          </h1>
          <p className="mt-4 max-w-md text-slate-300">
            Sign in once and move between your student records, courses and
            admissions without logging in again.
          </p>

          <ul className="mt-10 space-y-4">
            {platforms.map((p) => (
              <li key={p.name} className="flex items-center gap-4">
                <div className={`rounded-lg p-2.5 ${p.color}`}>
                  <p.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-sm text-slate-400">{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="flex items-center gap-2 text-sm text-slate-400">
          <ShieldCheck className="h-4 w-4" />
          Protected by Single Sign-On
        </p>
      </div>

      <div className="relative flex items-center justify-center bg-slate-50 p-6 transition-colors dark:bg-slate-950 sm:p-12">
        <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <GraduationCap className="h-7 w-7 text-brand dark:text-indigo-400" />
            <span className="text-lg font-bold text-slate-900 dark:text-white">University Portal</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Sign in</h2>
          <p className="mt-1 text-slate-600 dark:text-slate-400">Use your university account.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@uni.edu"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-800">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-8 rounded-lg bg-white p-4 text-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <p className="font-medium text-slate-900 dark:text-white">Demo accounts</p>
            <p className="mt-1 text-slate-600 dark:text-slate-400">Student: student@uni.edu / 123456</p>
            <p className="text-slate-600 dark:text-slate-400">Faculty: faculty@uni.edu / 123456</p>
            <p className="text-slate-600 dark:text-slate-400">Admin: admin@uni.edu / 123456</p>
            <div className="mt-2 flex gap-4">
              <button
                type="button"
                onClick={() => fillDemo('student@uni.edu')}
                className="font-medium text-brand hover:underline dark:text-indigo-400"
              >
                Fill student
              </button>
              <button
                type="button"
                onClick={() => fillDemo('faculty@uni.edu')}
                className="font-medium text-lms hover:underline dark:text-emerald-400"
              >
                Fill faculty
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@uni.edu')}
                className="font-medium text-violet-600 hover:underline dark:text-violet-400"
              >
                Fill admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}