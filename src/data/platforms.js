import { Database, BookOpen, UserPlus } from 'lucide-react'

export const platformMeta = {
  sis: {
    name: 'SIS',
    icon: Database,
    bg: 'bg-sis',
    soft: 'bg-blue-50 text-sis dark:bg-blue-950/60 dark:text-blue-300',
  },
  lms: {
    name: 'LMS',
    icon: BookOpen,
    bg: 'bg-lms',
    soft: 'bg-emerald-50 text-lms dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  admissions: {
    name: 'Admissions',
    icon: UserPlus,
    bg: 'bg-admissions',
    soft: 'bg-amber-50 text-admissions dark:bg-amber-950/60 dark:text-amber-300',
  },
}