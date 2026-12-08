const styles = {
  A: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  B: 'bg-blue-50 text-blue-700 ring-blue-200',
  C: 'bg-amber-50 text-amber-700 ring-amber-200',
  D: 'bg-orange-50 text-orange-700 ring-orange-200',
  F: 'bg-red-50 text-red-700 ring-red-200',
}

export default function GradeBadge({ grade }) {
  const style = styles[grade.charAt(0)]

  return (
    <span
      className={`inline-flex min-w-10 justify-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}
    >
      {grade}
    </span>
  )
}